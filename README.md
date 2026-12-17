# Jatin’s portfolio

React + Vite, with case studies written in MDX. Use Bun for dependencies and scripts and Node 22.12+ for Vite.

- `bun install --frozen-lockfile` installs pinned packages.
- `bun run dev` starts local development.
- `bun run test` checks links, the résumé and every case study.
- `bun run build` creates the static site in `dist/`, with a page for each case study at `/writing/<slug>/`. Serve with `bun run preview`.
- `bun run standalone` rebuilds and creates an offline copy at `dist/portfolio.html`.

## Publish

Upload `dist/` to any static host. Links are relative, so it also works from a subfolder. Build with the
public address to add canonical links and a sitemap:

```bash
SITE_URL=https://example.com bun run build
```

`src/site.js` holds the home page's title and description. A case study's come from its `meta`.

## Add a case study

1. Create `src/content/<slug>.mdx`. Start with a `meta` export and write the rest in Markdown:

   ```mdx
   export const meta = {
   	title: "What the piece is called",
   	summary: "Two sentences for the home page.",
   	problem: "What was wrong or unknown.",
   	approach: "What we did about it.",
   	result: "What changed, with the number if there is one.",
   	tools: ["PostgreSQL", "Redis"],
   };

   The article starts here.
   ```

2. Add it to `src/content/index.js`. The order there is the order on the home page.
   Its page address comes from the slug, so avoid changing a slug after sharing it.
3. Optional: draw it a small picture in `sketches` in `src/components/CaseStudies.jsx`.

Link to another case study with `#writing/<slug>`; the site turns it into the right address.
An `.mdx` file can import a React component, as the case studies do for their diagrams in `src/components/diagrams.jsx`.

## Where things are

- `src/App.jsx` sets the page structure. Each section is a file in `src/components`.
- `src/components/Board.jsx` is the whiteboard at the top: its sentences, questions and drawing.
- `src/styles.css` holds the colours and type at the top, as variables.

The résumé is a public component. Keep employer-specific implementation details private, and keep
addresses, account ids and customer names out of case studies. The tests check for the first two.
