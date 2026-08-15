import { useEffect, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

type PdfPage = {
  width: number;
  height: number;
  url: string;
};

/**
 * Renders every page of `file` as a crisp canvas image laid out in normal
 * document flow. The whole resume is visible top-to-bottom — no embedded
 * PDF viewer toolbar, no inner scrollbar, nothing cut off.
 */
export function ResumePdf({ file }: { file: string }) {
  const [pages, setPages] = useState<PdfPage[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch(file);
        if (!response.ok) throw new Error("Failed to fetch resume PDF");
        const data = await response.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data }).promise;
        if (cancelled) return;

        const rendered: PdfPage[] = [];
        // Fixed scale — the canvases are displayed at container width, so
        // rendering at ~2x keeps text crisp on high-DPI screens.
        const scale = 2;

        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas unsupported");

          await page.render({ canvas, canvasContext: ctx, viewport }).promise;
          if (cancelled) return;
          rendered.push({
            width: canvas.width,
            height: canvas.height,
            url: canvas.toDataURL("image/png"),
          });
        }
        if (!cancelled) setPages(rendered);
      } catch (err) {
        console.error("Failed to render resume PDF:", err);
        if (!cancelled) setError(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [file]);

  if (error) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center rounded-b-3xl bg-ink/[0.03] p-8 text-center">
        <p className="text-sm text-ink-muted">
          Couldn&apos;t render the resume preview. Use{" "}
          <strong>Download Resume</strong> to open the PDF directly.
        </p>
      </div>
    );
  }

  if (pages.length === 0) {
    return (
      <div
        role="status"
        aria-label="Loading resume"
        className="flex min-h-[40vh] items-center justify-center rounded-b-3xl bg-ink/[0.03]"
      >
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
      </div>
    );
  }

  return (
    <div className="rounded-b-3xl bg-ink/[0.03] p-4 sm:p-7">
      {pages.map((page, i) => (
        <img
          key={i}
          src={page.url}
          alt={`Resume page ${i + 1}`}
          className="mx-auto w-full max-w-[860px] rounded-sm shadow-[0_18px_50px_-20px_rgba(36,54,77,0.35)]"
          style={{ aspectRatio: `${page.width} / ${page.height}` }}
        />
      ))}
    </div>
  );
}
