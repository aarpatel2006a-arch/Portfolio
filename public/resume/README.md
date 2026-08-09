# ATS-friendly resume

Drop your preferred ATS-friendly resume PDF here as:

```
public/Aaryan-Patel-Resume.pdf
```

(That's the `public/` root — the file should sit next to `portrait.png`, not inside this folder.)

The site checks for that exact file: the moment it exists, every
**Download Resume** action (the Resume section on the landing page and the
top bar of `/resume`) serves *your* PDF instead of the browser print of the
generated resume page. Until then, downloads fall back to the generated page.
