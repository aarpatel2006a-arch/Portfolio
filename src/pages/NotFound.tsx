import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { site } from "@/data/personal";
import { usePageMeta } from "@/hooks/use-page-meta";
import { Magnetic } from "@/components/portfolio/Magnetic";
import { Portrait } from "@/components/portfolio/Portrait";

/**
 * 404 — editorial dead end.
 * Same design language as the landing page: glass, restrained serif accents,
 * and a path back to the record instead of a dead wall.
 */
export default function NotFound() {
  usePageMeta(
    "Page not found — Aaryan Patel",
    "This page does not exist. Return to Aaryan Patel's site.",
  );

  return (
    <main className="relative flex min-h-screen flex-col overflow-x-clip">
      {/* ambient echo of the landing environment */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 40% at 82% 8%, rgba(217,190,110,0.12), transparent 70%)," +
              "radial-gradient(44% 36% at 12% 34%, rgba(190,90,51,0.06), transparent 70%)",
          }}
        />
        <div className="grid-lines absolute inset-0" />
        <div className="noise absolute inset-0" />
      </div>

      <div className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-5 sm:px-8">
        {/* top bar */}
        <header className="flex h-20 items-center justify-between">
          <a
            href="/"
            data-cursor
            className="group flex items-center gap-3"
            aria-label={`${site.name} — home`}
          >
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/70 bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-transform duration-300 group-hover:scale-105">
              <Portrait className="text-base" />
            </span>
            <span className="hidden text-sm font-semibold tracking-tight text-foreground sm:block">
              {site.name}
            </span>
          </a>
          <span className="eyebrow">Research → Analysis → Strategy → Execution</span>
        </header>

        {/* 404 */}
        <div className="flex flex-1 flex-col items-center justify-center pb-24 pt-10 text-center">
          <p className="eyebrow flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
            Error 404
            <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
          </p>

          <h1 className="mt-6 font-display text-[clamp(5rem,20vw,12rem)] italic leading-[0.9] tracking-[-0.03em] text-foreground">
            404
          </h1>

          <p className="mt-4 max-w-md text-base leading-relaxed text-ink-soft md:text-lg">
            The analysis trail ends here. This page doesn't exist — but the
            full record is still one click away.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Magnetic>
              <a
                href="/"
                data-cursor
                className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_40px_-14px_rgba(122,94,30,0.35)] transition-all duration-300 hover:bg-[#2a2a2a]"
              >
                <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
                Back to home
              </a>
            </Magnetic>
            <Magnetic strength={0.18}>
              <a
                href="/resume"
                data-cursor
                className="group inline-flex items-center gap-2 rounded-full border border-ink/12 bg-white/60 px-7 py-3.5 text-sm font-semibold text-foreground backdrop-blur-md transition-all duration-300 hover:border-white hover:bg-white"
              >
                <FileText className="h-4 w-4 text-ink-muted transition-transform duration-300 group-hover:translate-y-0.5" />
                View resume
              </a>
            </Magnetic>
            <a
              href="/#contact"
              data-cursor
              className="group link-underline text-sm font-semibold text-foreground"
            >
              Let's Connect
              <ArrowRight className="ml-1 inline-block h-3.5 w-3.5 text-ink-muted transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
