# jordan-lago

Static website for jordanlago.com, built on a mirrored Next.js static export.
Not an application build; HTML plus Python tooling that produced it.

## Layout

| Path | What |
|---|---|
| `*.html` | Site pages (`about.html`, `archive.html`, …) |
| `_next/`, `favicon/`, `fonts.googleapis.com/`, `fonts.gstatic.com/` | Static assets |
| `admin/` | Admin section |
| `httrack_complete/`, `httrack_shkoon/`, `hts-cache/` | Raw HTTrack mirror output |
| `jordanlago.com/` | Mirror of the target domain |
| `*.py` | One-off scrapers and fixup scripts |

## Python scripts

Single-purpose, already-run migration tools — not a maintained pipeline:
scrapers (`advanced_asset_scraper.py`, `comprehensive_scraper.py`,
`playwright_scraper.py`, `focused_scraper.py`, `website_downloader.py`),
asset fetchers (`download_404_assets.py`, `download_fonts.py`,
`download_missing_assets.py`, `complete_downloader.py`,
`simple_missing_assets.py`), and fixups (`fix_all_links.py`, `fix_links.py`,
`fix_domains.py`, `fix_instagram.py`, `fix_instagram_final.py`,
`rebrand_to_jordan_lago.py`).

Re-running any of them can overwrite hand-edited HTML. Don't run one without
asking first.

## Hosting

Live at jordanlago.com on the cPanel server `server.cloudclinichost.com`
(account `jordanlago`, web root `/home/jordanlago/public_html`), not Vercel.
`.htaccess` does what `vercel.json` did (clean URLs, redirects). Upload the
files `.vercelignore` does not exclude, then clear the account's nginx cache.

## Content

Only Jordan's own content is published: home, work (Crankdat), about, contact
and `work/crankdat-get-cranked-tour.html`. The LO2S placeholder projects,
archive, legal page, showreels and mirrored images were removed on 2026-12-12.

Each page is a Next.js static export: data lives in the page's
`__NEXT_DATA__` script and the matching `_next/data/<buildId>/*.json`; keep
the two in sync. The `#__next` div holds only the preloader; the bundle
renders the rest. `_app-jl20261212.js`, `about-jl20261212.js` and
`contact-jl20261212.js` are hand-patched bundles (logo, site name, analytics
off, empty sections hidden). Rename a bundle again if you patch it, so
browsers fetch the new file.

## State

`.bak.<timestamp>`, `.prev` and `.working` files are leftovers from the fixup
scripts and the CMS; they are gitignored or untracked and safe to delete.
The `.mov` files in the root are untracked source footage.

## Editing

Edit the HTML directly. There is no build step, no package.json, no tests.
