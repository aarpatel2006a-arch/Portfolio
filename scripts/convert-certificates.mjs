/**
 * Converts a certificate PDF in public/certificates/ into the PNG tile image
 * the Credentials section expects (same base name, .png extension).
 *
 * Renders page 1 of the PDF at 2x with @napi-rs/canvas (via pdfjs-dist's
 * CanvasFactory), so the credential tiles display the real certificate
 * without needing separately uploaded image files.
 *
 * Usage (one process per file — pdfjs keeps caches between documents, so
 * running them one at a time stays memory-safe):
 *
 *   for f in public/certificates/*.pdf; do bun scripts/convert-certificates.mjs "$f" || exit 1; done
 *
 * Re-run after replacing or adding any certificate PDF.
 */
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas } from "@napi-rs/canvas";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const certDir = path.join(projectRoot, "public", "certificates");
// Scale can be overridden per-run (SCALE=1.5 bun scripts/convert-certificates.mjs ...)
// for very large PDFs that would otherwise exhaust memory.
const scale = Number(process.env.SCALE) || 2;

class NodeCanvasFactory {
  create(width, height) {
    if (width <= 0 || height <= 0) throw new Error("Invalid canvas size");
    const canvas = createCanvas(width, height);
    return { canvas, context: canvas.getContext("2d") };
  }
  reset(canvasAndContext, width, height) {
    canvasAndContext.canvas.width = width;
    canvasAndContext.canvas.height = height;
  }
  destroy(canvasAndContext) {
    canvasAndContext.canvas.width = 0;
    canvasAndContext.canvas.height = 0;
    canvasAndContext.canvas = null;
    canvasAndContext.context = null;
  }
}

const onlyFile = process.argv[2];
const onlyBase = onlyFile ? path.basename(onlyFile) : undefined;
const allPdfs = (await readdir(certDir)).filter((f) => /\.pdf$/i.test(f));
const pdfs = onlyBase
  ? allPdfs.filter((f) => f.toLowerCase() === onlyBase.toLowerCase())
  : allPdfs;

if (pdfs.length === 0) {
  console.log(
    onlyFile
      ? `No matching PDF for "${onlyFile}" in public/certificates/.`
      : "No PDFs found in public/certificates/ - nothing to convert.",
  );
  process.exit(1);
}

for (const file of pdfs) {
  const slug = file.replace(/\.pdf$/i, "");
  const outPath = path.join(certDir, `${slug}.png`);
  try {
    // pdfjs requires a plain Uint8Array (a Node Buffer is rejected)
    const data = new Uint8Array(await readFile(path.join(certDir, file)));
    const doc = await getDocument({
      data,
      CanvasFactory: NodeCanvasFactory,
      // Some certificates embed a scan at enormous resolution (e.g. 17068x7159
      // in goldman-ops.pdf). Cap image decode size so rendering stays far
      // below the process memory limit — the tiles only need ~1-2k px anyway.
      maxImageSize: 4096,
    }).promise;

    const page = await doc.getPage(1);
    const viewport = page.getViewport({ scale });
    const canvas = createCanvas(
      Math.floor(viewport.width),
      Math.floor(viewport.height),
    );
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvas,
      canvasContext: ctx,
      viewport,
      background: "#ffffff",
    }).promise;

    const buf = canvas.toBuffer("image/png");
    await writeFile(outPath, buf);
    console.log(
      `OK ${slug}.png  (${Math.round(buf.length / 1024)} KB - ${canvas.width}x${canvas.height})`,
    );
  } catch (err) {
    console.error(`FAIL ${file} - ${err?.message ?? err}`);
    process.exitCode = 1;
  }
}
