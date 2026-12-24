# hugodk.com

Hugo Dettner Källander’s personal blog and project portfolio. The writing feed uses an adapted HyperUI pattern, with Astro generating static HTML and Tailwind CSS compiled at build time.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

The homepage features projects, a short bio and work history. The Focus archive with a plain index is at `/projects/` and the full bio is at `/about/`. Edit project metadata in `src/projects.ts` and technical descriptions in `src/components/ProjectDescription.astro`. The current comparison defaults are in `src/lib/journalDefaults.ts`.

Keep local-only posts and their images in `src/preview-posts.ts`. Published posts belong in `src/content.ts`. Only development builds include preview posts. If you publish a preview image, also update the hosted asset check in `.github/workflows/deploy.yml`.

In development, use **Layout** to adjust the Chinese headings and portrait treatments. On the Projects page, choose **Focus → Accordion** to try expanding projects in place on phones. **Images** and **Print** control the project illustrations. Close the comparison with **×** to access **Design debug** and the earlier layout. Open `/?design=classic` to preview the writing feed. Posts marked `sample: true` or `draft: true` are excluded from production and PR builds. Production also omits the design controls. Run `npm run lint` for Astro and TypeScript diagnostics, then `npm run build` and `npm run preview` to check the visitor layout.

The homepage uses the transparent portrait in `src/assets/portrait-studies/coast.png`. For additional local photo previews, put portrait crops (`.jpg` or `.png`) in the ignored `portraits.local/` directory and open `/about/?photos` on the dev server. Previous and Next cycle through the photos in filename order. Choose **Ink drawing** to compare with the current artwork. **Corners** and **Edge** work independently of the grayscale, film grain, and dot filters. Rounded, clipped, and scooped corners also have a size slider. Saving records the filename and preview settings without copying local alternatives into the site build.

Each section has its own **Color intensity** slider. The midpoint keeps the original colors. Negative values mix in black, and positive values mix in white, up to 80% in either direction. Writing covers both the feed and individual posts. Fine marks switch to dark ink on pale backgrounds.

**Grain density** adjusts the number of flecks from 0% to 200% of the original texture. **Grain opacity** adjusts their contrast. **Save to config file** records all pages’ current choices in `design-decisions.json` in the repository root. The file is a snapshot for review. Only another explicit save replaces it. Changing or resetting previews leaves the snapshot and visitor defaults alone.

The feed takes up to 45 words from the first text paragraph, adding an ellipsis only when it cuts that paragraph short. Place images in the post’s content in reading order. Third-party notices are in `public/licenses/`.

## Production assets

The build renders the geometry in `ReliefPlate.astro` as one blue SVG per project. The browser layers a shared grain texture over each print. Tiny previews in the HTML keep their colour while the full illustrations load. The identity exporter uses flattened images so the grain survives sharing.

Roles, dates and actions use the device’s system UI font, followed by Helvetica Neue, Avenir Next and Verdana. Compare alternatives in the development toolbar under **Aa → Sans-serif**.

The final build steps subset Noto Serif using text from every generated page, then extract the shared journal stylesheet and remove unused design variants. If you add text or classes only through JavaScript, check that the production preview still includes the necessary glyphs and styles.

## Icons and share images

Open `/preview/identity/` on the dev server to compare favicons and share cards. Clicking a design updates the comparison URL. To change the rendered files, edit `identity` in `src/lib/identity.ts`, then run `npm run identity` with Google Chrome installed and the dev server running. Set `ASTRO_ORIGIN` if the server is using a port other than 8080. The optional `IDENTITY_SAMPLES` environment variable exports all the variants to a separate directory. The production build uses the generated files in `public/` and excludes the comparison page.

## Cloudflare Pages

GitHub Actions runs lint, builds the site on Node 24, and checks for local-only writing assets. A separate job uploads the checked artifact to the Cloudflare Pages project `hugodk` using Direct Upload. Keep the account ID in the Actions variable `CLOUDFLARE_ACCOUNT_ID` and the token with Cloudflare Pages Edit access in the Actions secret `CLOUDFLARE_API_TOKEN`.

- Pushes to `main` publish to [hugodk.com](https://hugodk.com/).
- In-repo pull requests deploy to a `pr-<number>` preview. The deployment URL is in the workflow run. Forks and Dependabot run only the build checks.
- For a rollback, open **Workers & Pages → hugodk → Deployments**, select a known good production deployment, and choose **Rollback**. Fix or revert the change in Git before the next push to `main`.

The build writes `dist/_headers` after the stylesheet and font get their final hashes. It sends preload hints on the three journal pages and one-year immutable caching for hashed Astro assets. Leave HTML and unversioned resources on Pages’ built-in cache policy. Avoid a second HTML cache rule in the zone because it can serve stale pages after deployment. The `www` host redirects to the apex, preserving the path and query.
