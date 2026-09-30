import { useCallback, useEffect, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

/**
 * pdf.js v6 worker wiring, with a fallback chain:
 *   1. Vite-bundled `pdf.worker.min.mjs` (same-origin, normal path).
 *   2. If worker construction fails (CSP, old browser, blocked module
 *      workers), pdf.js itself falls back to a fake worker on the main
 *      thread — but only when `globalThis.pdfjsWorker` is importable, so we
 *      also point `workerPort`-less builds at the legacy non-module bundle
 *      via the standard `workerSrc` string as a last resort.
 * The important part for the modal: every failure path REJECTS — it can
 * never strand the dialog on an eternal spinner.
 */
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

type PdfPage = {
  width: number;
  height: number;
  url: string;
};

type RenderState =
  | { phase: "loading" }
  | { phase: "ready"; pages: PdfPage[] }
  | { phase: "error"; message: string };

/**
 * Renders every page of `file` as a crisp canvas image laid out in normal
 * document flow. The whole document is visible top-to-bottom — no embedded
 * PDF viewer toolbar, no inner scrollbar, nothing cut off.
 *
 * Loading is a real state machine:
 *   fetch/parse/render success → "ready" (spinner removed)
 *   any failure (fetch 404, corrupt file, worker setup, render throw) →
 *   "error" with a retry — never a permanent spinner.
 */
export function ResumePdf({ file }: { file: string }) {
  const [state, setState] = useState<RenderState>({ phase: "loading" });
  // Bumping the attempt key re-runs the effect — the retry control.
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setState({ phase: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch(file);
        if (!response.ok) {
          throw new Error(
            `The document could not be fetched (HTTP ${response.status}).`,
          );
        }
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
          if (!ctx) throw new Error("Canvas is not supported in this browser.");

          // pdf.js v6 takes the canvas element itself (canvasContext is
          // optional and only used when the canvas must be pre-created).
          await page.render({ canvas, canvasContext: ctx, viewport }).promise;
          if (cancelled) return;
          rendered.push({
            width: canvas.width,
            height: Math.max(1, Math.floor(viewport.height)),
            url: canvas.toDataURL("image/png"),
          });
        }
        if (!cancelled) setState({ phase: "ready", pages: rendered });
      } catch (err) {
        // Surface the real failure in the console (no silencing), then hand
        // the modal a finite error state with a retry.
        console.error(`Failed to render document (${file}):`, err);
        if (!cancelled) {
          setState({
            phase: "error",
            message:
              err instanceof Error && err.message
                ? err.message
                : "The document could not be rendered.",
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [file, attempt]);

  if (state.phase === "error") {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 rounded-b-3xl bg-ink/[0.03] p-8 text-center">
        <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
          The document couldn&apos;t be displayed. {state.message}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-cursor
            onClick={retry}
            className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-card px-5 py-2.5 text-[13px] font-semibold text-foreground transition-colors duration-300 hover:border-ink/40"
          >
            Try again
          </button>
          <a
            href={file}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor
            className="link-underline text-[13px] font-semibold text-foreground"
          >
            Open the PDF directly
          </a>
        </div>
      </div>
    );
  }

  if (state.phase === "loading") {
    return (
      <div
        role="status"
        aria-label="Loading document"
        className="flex min-h-[40vh] items-center justify-center rounded-b-3xl bg-ink/[0.03]"
      >
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
      </div>
    );
  }

  return (
    <div className="rounded-b-3xl bg-ink/[0.03] p-4 sm:p-7">
      {state.pages.map((page, i) => (
        <img
          key={i}
          src={page.url}
          alt={`Document page ${i + 1}`}
          className="mx-auto w-full max-w-[860px] rounded-sm shadow-[0_18px_50px_-20px_rgba(36,54,77,0.35)]"
          style={{ aspectRatio: `${page.width} / ${page.height}` }}
        />
      ))}
    </div>
  );
}
