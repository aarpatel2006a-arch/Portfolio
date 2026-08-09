import { useEffect, useState } from "react";
import { resume } from "@/data/personal";

/**
 * Detects whether the preferred ATS-friendly resume PDF (public/Aaryan-Patel-Resume.pdf)
 * is present. When it exists, download actions link straight to the file; until
 * then they fall back to the browser print of the generated /resume page, so the
 * site never shows a broken 404 while the file isn't uploaded.
 */
export function useResumeFile() {
  const [available, setAvailable] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(resume.file, { method: "HEAD" })
      .then((res) => {
        if (!cancelled) {
          setAvailable(res.ok);
          setChecked(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAvailable(false);
          setChecked(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return {
    file: resume.file,
    fileName: resume.fileName,
    /** True once the file's existence has been checked (avoid pop-in). */
    checked,
    /** True when the ATS-friendly PDF is present and downloadable. */
    available,
  };
}
