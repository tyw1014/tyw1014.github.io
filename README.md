# tyw1014.github.io

A personal homepage for the root of https://tyw1014.github.io. Node 24 builds static HTML from JSON and Markdown. Marked handles Markdown, KaTeX renders display math, and PDFKit produces a basic English CV. Inter and Lucide assets are served locally. Only the navigation and color toggle require browser JavaScript. No server application, database or API key is needed.

## Preview and publish

Install Node 24 with npm and Python 3 (local preview only). Run these from the repository root.

```sh
npm ci
npm run dev
```

Open http://localhost:4321. After editing, run `npm run build` in another terminal and refresh. The build replaces `dist/` entirely. Stop the server with Ctrl+C. For the optional browser checks, install Python Playwright and Chromium (`python3 -m pip install playwright` and `python3 -m playwright install chromium`). With the server running, run `npm test`. The test prefers system Chromium and writes screenshots in /tmp.

After review, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Push the approved files to main. The workflow in `.github/workflows/pages.yml` installs locked packages, builds and publishes only dist. You can also run it manually from Actions. Check the deployment URL, /personal/, /projects/basketball/, /cv.pdf and a missing path. Pages must be enabled before deploying. Root-relative URLs assume a user site, not a project subdirectory.

## Editing guide

- **content/profile.json** holds the display name, site URL, introduction, photo path and alt text, education, skills, links and updates. Set Email to a mailto URL and LinkedIn to your profile URL. Blank links and empty skills are hidden. Put newest updates first. Each takes title, url and either date or label. The first three appear on Home.
- **Experience** lives in the same file. Copy an experience object and place it in reverse chronological order. Include position and organization. Optional fields include period, location, description, responsibilities and achievements (string arrays), stack (array), links (label to URL object), research (boolean) and icon (Lucide filename without extension). The first two appear on Home.
- **content/projects.json** controls project order. Copy an entry, assign a unique lowercase slug with hyphens, and set title, description, image, alt, period, stack and status (Ongoing or Completed). Omitted status displays “Status pending”. Add highlights as an array and links as an object with GitHub and Demo keys. Use featured set to false to exclude a project from the first three featured entries.
- **content/projects/SLUG.md** adds optional detail below a project's summary. Start with level-two headings. Use standard Markdown images with root-relative paths, fenced code blocks, and display equations with $$ on separate lines above and below the formula. Include results only when verified.
- **content/research.json** contains interests, ongoing project slugs, publications and notes. Add a matching project before referencing its slug. Publications and notes use title, date, optional description and url. Empty lists are hidden. Mark relevant profile experiences with research set to true.
- **content/posts/** holds journal posts. Copy example.md to a lowercase hyphenated filename. Keep the JSON header above the line of three dashes. Set title, ISO date (YYYY-MM-DD), category, tags, excerpt and lang (en, zh-Hant or ja). Set cover and alt together or omit both. Write Markdown below the divider, starting headings at level two. Change draft to false to publish at /personal/filename/. Reading time is estimated automatically. Drafts are excluded from the build but visible in a public repository. Keep private writing outside the repo.
- **content/personal.json** holds about, sports and music text. Append photos with src, alt, caption, date and location. Put optimized WebP or JPEG files under public/photos and use paths beginning /photos/. Remove location metadata before sharing. For travel or sports stories, publish a journal post and link it from a record or milestone.
- **Sports records and milestones** use the records and milestones arrays in personal.json. Add objects with date, title, optional description (such as a race time or short story) and optional url. Arrange chronologically in the file.
- **CV** defaults to a one-page summary of the initial data. Add public/cv.pdf to override the generated download, especially for names outside the Latin alphabet. The HTML CV still uses the JSON files.
- **public/** contains static files, including the placeholder avatar, project illustrations, favicon, style.css and theme.js. **build.mjs** contains shared templates, page generation, metadata, sitemap, robots, 404 and PDF generation. Only use trusted content. Markdown and several text fields permit HTML.

Before launch, review the introduction and recent updates, replace the handle and avatar if desired, supply confirmed role dates, skills, project details and links, and check the generated CV. Personal writing, photographs, records, publications and milestones start empty.

## Languages

English pages keep their original URLs. Traditional Chinese pages use /zh-tw/ and the zh-TW language tag. The EN and 中文 links switch between matching pages. Both languages use the same CV PDF.

When editing English text, update the matching English key and Taiwanese Mandarin translation in `content/zh-TW.json`. Missing translations fall back to the original text. For translated project details, put `SLUG.zh-TW.md` beside `SLUG.md`. Journal entries retain their original language in both versions.
