import { ArrowLeft, FileDown, Printer } from "lucide-react";
import { useEffect } from "react";
import { useSearchParams } from "react-router";
import { contact, site } from "@/data/personal";
import { education } from "@/data/education";
import { roles } from "@/data/experience";
import { skillClusters } from "@/data/skills";
import { credentials } from "@/data/credentials";
import { usePageMeta } from "@/hooks/use-page-meta";
import { useResumeFile } from "@/hooks/use-resume-file";

/**
 * /resume — a single-page, print-ready record generated from the same
 * verified data the whole site runs on. "Download PDF" uses the browser's
 * print-to-PDF (the .no-print chrome is hidden, print stylesheet active).
 */
export default function Resume() {
  const [params] = useSearchParams();
  const resumeFile = useResumeFile();
  const downloadHref = resumeFile.available
    ? resumeFile.file
    : "/resume?print=1";
  // When the ATS-friendly PDF is present, show it directly on the page.
  const showPdf = resumeFile.checked && resumeFile.available;
  usePageMeta(
    "Resume — Aaryan Patel",
    "Aaryan Patel's resume — Business Analyst, Banking & Finance, with experience in business analysis, research operations and event management.",
  );

  useEffect(() => {
    if (params.get("print") === "1") {
      const t = window.setTimeout(() => window.print(), 450);
      return () => window.clearTimeout(t);
    }
  }, [params]);

  return (
    <main className="min-h-screen pb-20">
      {/* top bar (hidden when printing) */}
      <div className="no-print sticky top-0 z-30 border-b border-ink/8 bg-background/80 px-5 py-4 backdrop-blur-xl sm:px-8">
        <div className="mx-auto flex max-w-[880px] items-center justify-between gap-3">
          <a
            href="/"
            data-cursor
            className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
            Back to site
          </a>
          <div className="flex items-center gap-2.5">
            <a
              href={downloadHref}
              download={resumeFile.available ? resumeFile.fileName : undefined}
              data-cursor
              className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-white/70 px-5 py-2.5 text-sm font-semibold text-foreground backdrop-blur-md transition-all duration-300 hover:bg-white"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              {resumeFile.available ? "Download Resume" : "Download PDF"}
            </a>
            <button
              type="button"
              data-cursor
              onClick={() => window.print()}
              aria-label="Print resume"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/12 bg-white/70 text-ink-soft backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-primary"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* paper */}
      <div className="mx-auto mt-8 max-w-[880px] px-4 sm:px-8">
        {showPdf ? (
          <div className="glass print-page overflow-hidden rounded-3xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/8 px-5 py-4 sm:px-7">
              <p className="text-[12.5px] font-medium text-ink-muted">
                Your uploaded ATS-friendly resume
              </p>
              <a
                href={downloadHref}
                download={resumeFile.fileName}
                data-cursor
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-white transition-all duration-300 hover:bg-[#1d4ed8]"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                Download Resume
              </a>
            </div>
            <iframe
              src={resumeFile.file}
              title="Resume — Aaryan Patel"
              className="h-[76vh] w-full sm:h-[86vh]"
            />
          </div>
        ) : (
          <div className="glass print-page rounded-3xl p-8 sm:p-12">
          {/* header */}
          <header className="border-b-2 border-ink/80 pb-6">
            <h1 className="text-4xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
              {site.name}
            </h1>
            <p className="mt-2 text-base font-semibold text-primary">
              {site.role} · {site.positioning}
            </p>
            <p className="mt-1 text-[13px] text-ink-muted">
              {contact.location} · {contact.email} · {contact.phone} ·{" "}
              <a
                href={contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-primary"
              >
                {contact.linkedinLabel}
              </a>
            </p>
          </header>

          {/* summary */}
          <section className="mt-8">
            <h2 className="eyebrow border-b border-ink/10 pb-2">Summary</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">
              Business Administration professional specializing in Banking and
              Finance, with hands-on experience in business analysis, market
              research, research operations, reporting, process coordination
              and event management. Developing expertise in SAP S/4HANA Cloud,
              SAP Business AI and data analytics. Focused on business analysis,
              consulting, operations, financial services and research.
            </p>
          </section>

          {/* education */}
          <section className="mt-8">
            <h2 className="eyebrow border-b border-ink/10 pb-2">Education</h2>
            <div className="mt-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="text-[14px] font-semibold text-foreground">
                  {education.institution}
                </p>
                <p className="text-[12px] font-medium text-ink-muted">
                  {education.period}
                </p>
              </div>
              <p className="text-[13px] text-ink-soft">
                {education.degree} — {education.specialization}
                <span className="text-ink-muted"> · GPA {education.gpa}</span>
              </p>
              <p className="mt-2 text-[12px] text-ink-muted">
                <span className="font-semibold text-ink-soft">
                  Relevant coursework:
                </span>{" "}
                {education.coursework.join(" · ")}
              </p>
            </div>
          </section>

          {/* experience */}
          <section className="mt-8">
            <h2 className="eyebrow border-b border-ink/10 pb-2">Experience</h2>
            <div className="mt-4 space-y-5">
              {roles.map((role) => (
                <div key={role.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <p className="text-[14px] font-semibold text-foreground">
                      {role.title}
                      <span className="font-normal text-ink-soft">
                        {" "}
                        — {role.company}
                      </span>
                    </p>
                    <p className="text-[12px] font-medium text-ink-muted">
                      {role.period}
                    </p>
                  </div>
                  <p className="text-[12px] text-ink-muted">
                    {role.location} · {role.type}
                  </p>
                  <ul className="mt-2 grid gap-x-6 gap-y-1 pl-4 sm:grid-cols-2">
                    {role.responsibilities.map((item) => (
                      <li
                        key={item}
                        className="list-disc text-[12.5px] leading-relaxed text-ink-soft marker:text-primary"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* skills */}
          <section className="mt-8">
            <h2 className="eyebrow border-b border-ink/10 pb-2">Skills</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {skillClusters.map((cluster) => (
                <div key={cluster.id}>
                  <p className="text-[13px] font-semibold text-foreground">
                    {cluster.label}
                  </p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
                    {cluster.skills.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* credentials */}
          <section className="mt-8">
            <h2 className="eyebrow border-b border-ink/10 pb-2">
              Programs · Simulations · Credentials
            </h2>
            <ul className="mt-3 space-y-2.5">
              {credentials.map((credential) => (
                <li key={credential.id} className="text-[13px] leading-relaxed">
                  <span className="font-semibold text-foreground">
                    {credential.title}
                  </span>
                  <span className="text-ink-muted">
                    {" "}
                    — {credential.provider} ·{" "}
                    <span className="font-medium text-primary">
                      {credential.type}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <p className="mt-10 border-t border-ink/8 pt-4 text-[11px] text-ink-muted">
            Generated from verified data · {site.name} · {contact.email}
          </p>
          </div>
        )}
      </div>
    </main>
  );
}
