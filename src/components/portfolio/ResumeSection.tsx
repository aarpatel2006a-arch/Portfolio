import { ArrowRight, FileDown, FileText } from "lucide-react";
import { contact, site } from "@/data/personal";
import { education } from "@/data/education";
import { roles } from "@/data/experience";
import { skillClusters } from "@/data/skills";
import { useResumeFile } from "@/hooks/use-resume-file";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function ResumeSection() {
  const resume = useResumeFile();
  const downloadHref = resume.available ? resume.file : "/resume?print=1";
  return (
    <Section
      id="resume"
      eyebrow="Resume"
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
      <div className="grid gap-10 md:grid-cols-12 md:gap-8">
        {/* Actions */}
        <div className="md:col-span-5">
          <Reveal>
            <div className="glass rounded-3xl p-7 sm:p-9">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/80 bg-white/70 text-primary">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-tight text-foreground">
                Aaryan-Patel-Resume
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
                {resume.available
                  ? "Your ATS-friendly resume — a single-page PDF ready for recruiters and applicant-tracking systems."
                  : "A single-page, print-ready record of education, experience, skills and credentials — generated from the same verified data this site runs on."}
              </p>
              {resume.available && (
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
                  <FileDown className="h-3 w-3" aria-hidden="true" />
                  ATS-friendly PDF attached
                </span>
              )}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a
                  href="/resume"
                  data-cursor
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_40px_-14px_rgba(37,99,235,0.7)] transition-all duration-300 hover:bg-[#1d4ed8]"
                >
                  View Resume
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </a>
                <a
                  href={downloadHref}
                  download={resume.available ? resume.fileName : undefined}
                  data-cursor
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/12 bg-white/60 px-6 py-3 text-sm font-semibold text-foreground backdrop-blur-md transition-all duration-300 hover:bg-white"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  {resume.available ? "Download Resume" : "Download PDF"}
                </a>
              </div>
              <p className="mt-6 text-[12px] leading-relaxed text-ink-muted/80">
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

        {/* Resume preview */}
        <div className="md:col-span-7">
          <Reveal delay={0.1}>
            <a
              href="/resume"
              data-cursor
              className="group block"
              aria-label="Open the full resume"
            >
              <div className="glass glass-hover relative overflow-hidden rounded-3xl p-7 sm:p-9">
                <div className="flex items-center justify-between border-b border-ink/10 pb-5">
                  <div>
                    <p className="text-lg font-semibold tracking-tight text-foreground">
                      {site.name}
                    </p>
                    <p className="text-[12.5px] font-medium text-primary">
                      {site.role} — {site.positioning}
                    </p>
                  </div>
                  <span className="rounded-full bg-white/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
                    Preview
                  </span>
                </div>

                <div className="mt-5 space-y-5">
                  <div>
                    <p className="eyebrow mb-2">Education</p>
                    <p className="text-[13.5px] leading-relaxed text-ink-soft">
                      <strong className="text-foreground">{education.institution}</strong>{" "}
                      — {education.degree}, {education.specialization}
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
                        <li key={role.id} className="text-[13.5px] leading-snug text-ink-soft">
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

                <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-5">
                  <span className="text-[12px] font-medium text-ink-muted">
                    Resume · 1 page · PDF-ready
                  </span>
                  <span className="flex items-center gap-1.5 text-[13px] font-semibold text-primary">
                    Open full resume
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </a>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
