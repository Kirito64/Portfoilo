# Jatin’s portfolio

The site uses React 19, React Router, Vite and MDX. Use Bun for dependencies and scripts and Node 22.12+ for Vite.

- `bun install --frozen-lockfile` installs dependencies.
- `bun run dev` starts the React development server.
- `bun test` checks routes, bookmarks, content, diagrams and experiment data.
- `bun run build` prerenders the application into `dist/`. Run `bun run preview` to test hydration and client navigation.
- `bun run standalone` also produces `dist/portfolio.html`, an offline copy with hash navigation.

## Routes and rendering

`src/App.jsx` defines the routes used by both BrowserRouter and the build’s StaticRouter. Use clean URLs such as `/work`, `/projects#chip-8`, `/writing` and `/resume`. Short essays use `/writing/<slug>/short` and full articles use `/writing/<slug>`. Old HTML links and the original CV bookmark are mapped in the same module.

Edit the main pages in `src/v2/`. Layout supplies navigation, footer and character markup. The page effect starts the Three.js scene and releases its listeners and GPU resources on unmount. The still character remains available if WebGL fails.

## Publish

Deploy `dist/` at the site root. The build creates Cloudflare redirect and rewrite rules for old bookmarks and direct visits. Set `SITE_URL` to the public origin at build time to include canonical URLs and a sitemap.

## Add a long-form article

1. Create `src/content/<slug>.mdx`. The title and summary supply the article metadata.

   ```mdx
   export const meta = {
     title: "What happens when you interrupt a voice tutor?",
     summary: "Why we replay one sentence and throw away the next explanation.",
   };

   Start with a specific moment, question or observation.
   ```

2. Add the article to `src/content/index.js`. Its position sets the “Read next” link. Keep published slugs stable.

When reporting measurements, include what you counted and the size of the sample. Distinguish illustrative examples from production data.

Link to another article with `#writing/<slug>`; the site turns it into the right address.
An `.mdx` file can import a React component, as the articles do for their diagrams in `src/components/diagrams.jsx`.

The lesson walkthrough, diagrams and experiments render inside the article’s React tree. The article stylesheet extends the shared layout. The résumé has its own screen and print styles.

The résumé is a public component. Keep employer-specific implementation details private, and keep
addresses, account ids and customer names out of articles. The tests check for the first two.

## Experiment articles

The two interactive articles use recorded results. Run `bun scripts/experiment-data.ts` after changing the recorded runs to rebuild the small JSON files in `src/experiments/`. This step makes no model calls. Run `bun run test` to check those files against the original measurements. The protocols and runners live in `experiments/01-workers` and `experiments/02-judge`. The public judge example keeps votes in memory only.
