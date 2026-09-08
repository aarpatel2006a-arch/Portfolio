# Certificates

Drop your certificate files into this folder using the exact filenames below.
The Credentials section picks them up automatically — no code changes needed.

Each credential can use a **PNG/JPG image** and/or a **PDF** (same base name):

The tile images (`*.png`) are auto-generated from the `*.pdf` certificates with:

    for f in public/certificates/*.pdf; do bun scripts/convert-certificates.mjs "$f"; done

Re-run that after replacing or adding any certificate PDF — it renders page 1
of each PDF into the matching `.png` tile image automatically.

| Slug                    | PNG (image)                    | PDF                              |
| ----------------------- | ------------------------------ | -------------------------------- |
| mckinsey-forward        | mckinsey-forward.jpeg          | — (Credly badge, verify link)    |
| goldman-ops             | goldman-ops.png                | goldman-ops.pdf                  |
| siemens-pm              | siemens-pm.png                 | siemens-pm.pdf                   |
| bcg-strategy-consulting | bcg-strategy-consulting.png    | bcg-strategy-consulting.pdf      |
| mastercard-advisors     | mastercard-advisors.png        | mastercard-advisors.pdf          |
| tata-esg                | tata-esg.png                   | tata-esg.pdf                     |
| deloitte-data-analytics | deloitte-data-analytics.png    | deloitte-data-analytics.pdf      |
| quantitative-research   | quantitative-research.png      | quantitative-research.pdf        |
| sap-s4hana              | sap-s4hana.png                 | sap-s4hana.pdf                   |
| sap-business-ai         | sap-business-ai.png            | sap-business-ai.pdf              |

If a PDF is present it takes priority in the viewer; otherwise the image is shown.
