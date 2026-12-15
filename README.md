# KennethJSmithDev.github.io

Public, mobile-first personal landing page. Plain HTML, CSS and JavaScript with no build dependencies.

- `index.html` and `portfolio.css`: responsive engineering portfolio, public project links, approach, recognition/résumé navigation and contact links. Existing public-source achievement cards remain on `achievements.html`.
- `achievements.html`: interactive HARlographic deck with source-linked achievements.
- `resume.html` and `resume.css`: public-source professional profile, linked from the landing page; no unpublished work.
- `hardeck.js`: loads only the curated, public `KennethJSmithDev/KennethJSmithDev` `achievements.public.json` manifest. Also reads release metadata exclusively from an explicit public-repository allowlist in that manifest.
- `hardeck.css`: responsive holographic styling with reduced-motion support.
- `recognition.css`: small landing-page recognition styles.

**Publication boundary:** a private research inventory is never sent to the browser or bundled in this repository. Published cards require an approved public manifest, dated evidence, and a separate privacy gate. If the public feed is unavailable, the deck shows a clearly labeled historical two-card fallback, not invented live standings.

The existing externally hosted Doc's Lab link is intentionally unchanged. No Azure deployment is triggered by editing this repository.

To preview locally, open `index.html` or `achievements.html`; to publish, review the change branch, perform privacy and mobile checks, and merge to the GitHub Pages default branch.
