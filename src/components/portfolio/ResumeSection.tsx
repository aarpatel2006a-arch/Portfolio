import { ArrowRight, FileDown } from "lucide-react";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { contact, site } from "@/data/personal";
import { education } from "@/data/education";
import { roles } from "@/data/experience";
import { skillClusters } from "@/data/skills";
import { useResumeFile } from "@/hooks/use-resume-file";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

// pdf.js is heavy (~500 KB) — keep it out of the first load and only pull it
// in once the section is actually reached.
const ResumePdf = lazy(() =>
  import("./ResumePdf").then((m) => ({ default: m.ResumePdf })),
);

function PreviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading resume preview"
      className="flex min-h-[28vh] items-center justify-center rounded-b-3xl bg-ink/[0.03]"
    >
      <div className="flex items-center gap-3 text-[13px] text-ink-muted">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
        Rendering the document…
      </div>
    </div>
  );
}

/** Data-driven stand-in, shown only if the PDF itself can't be reached. */
function GeneratedSummary() {
  return (
    <div className="space-y-6 rounded-b-3xl bg-ink/[0.03] p-6 sm:p-8">
      <div>
        <p className="eyebrow mb-2">Education</p>
        <p className="text-[13.5px] leading-relaxed text-ink-soft">
          <strong className="text-foreground">{education.institution}</strong> —{" "}
          {education.degree}, {education.specialization}
          <span className="text-ink-muted">
            {" "}
            · {education.period} · GPA {education.gpa}
          </span>
        </p>
      </div>

      <div>
        <p className="eyebrow mb-2">Experience</p>
        <ul className="space-y-2.5">
          {roles.map((role) => (
            <li
              key={role.id}
              className="text-[13.5px] leading-snug text-ink-soft"
            >
              <span className="font-semibold text-foreground">{role.title}</span>
              <span className="text-ink-muted">
                {" "}
                — {role.company} · {role.period}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="eyebrow mb-2">Capabilities</p>
        <p className="text-[13.5px] leading-relaxed text-ink-soft">
          {skillClusters
            .flatMap((c) => c.skills)
            .slice(0, 8)
            .join(" · ")}
          <span className="text-ink-muted"> · and more</span>
        </p>
      </div>
    </div>
  );
}

export function ResumeSection({ sub = false }: { sub?: boolean }) {
  const resumeFile = useResumeFile();
  const file = resumeFile.file;
  const downloadHref = resumeFile.available ? file : "/resume?print=1";

  // The preview is the real document, rendered as page images. Mount it the
  // first time the section approaches the viewport, then leave it mounted so
  // scrolling back up is instant.
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [previewRequested, setPreviewRequested] = useState(
    // Without IntersectionObserver there is nothing to wait for — just render.
    () => typeof IntersectionObserver === "undefined",
  );

  useEffect(() => {
    if (previewRequested || !resumeFile.available) return;
    const node = frameRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPreviewRequested(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [previewRequested, resumeFile.available]);

  const showPdf = resumeFile.available && previewRequested;

  return (
    <Section
      id="resume"
      index={sub ? undefined : "09"}
      eyebrow="Resume"
      sub={sub}
      title={
        <>
          The record, in{" "}
          <span className="font-display font-normal italic text-cool">
            one page.
          </span>
        </>
      }
      intro="The resume is the working document; this site is the full story. Together they give a complete picture — structure here, narrative there."
    >
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        {/* Actions */}
        <div className="md:col-span-5">
          <Reveal>
            <div className="md:sticky md:top-28">
              <p className="eyebrow">Aaryan Patel — Resume</p>
              <h3 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
                My complete professional record.
              </h3>
              <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-ink-soft">
                A print-ready, ATS-friendly summary of education, experience,
                skills and credentials — generated from the same verified data
                this site runs on.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="/resume"
                  data-cursor
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-[13.5px] font-semibold text-primary-foreground transition-colors duration-300 hover:bg-[#1c2c40]"
                >
                  View Resume
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </a>
                <a
                  href={downloadHref}
                  download={resumeFile.available ? resumeFile.fileName : undefined}
                  data-cursor
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/20 bg-transparent px-6 py-3 text-[13.5px] font-semibold text-foreground transition-colors duration-300 hover:border-ink/40 hover:bg-card"
                >
                  <FileDown className="h-4 w-4" />
                  {resumeFile.available ? "Download Resume" : "Download PDF"}
                </a>
              </div>
              <p className="mt-6 text-[12px] leading-relaxed text-ink-muted">
                <a
                  href={`mailto:${contact.email}`}
                  className="link-underline font-medium text-foreground"
                >
                  Email {site.name}
                </a>{" "}
                to request a copy in another format.
              </p>
            </div>
          </Reveal>
        </div>

        {/* Document preview — the actual PDF, rendered in place */}
        <div className="md:col-span-7">
          <Reveal delay={0.1} y={40}>
            <div
              ref={frameRef}
              className="overflow-hidden rounded-3xl border border-ink/10 bg-card shadow-[0_24px_60px_-40px_rgba(36,54,77,0.45)]"
            >
              <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4 sm:px-7">
                <div>
                  <p className="text-[13.5px] font-semibold tracking-tight text-foreground">
                    {site.name} — Resume
                  </p>
                  <p className="text-[11.5px] font-medium text-ink-muted">
                    {resumeFile.available
                      ? resumeFile.fileName
                      : "Generated from this site's data"}
                  </p>
                </div>
                <a
                  href="/resume"
                  data-cursor
                  className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2 text-[12.5px] font-semibold text-foreground transition-colors duration-300 hover:border-ink/40"
                >
                  Open full resume
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </a>
              </div>

              {showPdf ? (
                <Suspense fallback={<PreviewSkeleton />}>
                  <ResumePdf file={file} />
                </Suspense>
              ) : resumeFile.checked && resumeFile.available ? (
                <PreviewSkeleton />
              ) : (
                <GeneratedSummary />
              )}
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-ink-muted">
              The preview above is the exact PDF served by{" "}
              <strong className="text-foreground">Download Resume</strong> —
              the same file recruiters receive.
            </p>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
