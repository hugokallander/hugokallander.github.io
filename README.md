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

## GitHub Pages deployment setup (beginner step-by-step)

This repository uses GitHub Actions to build and deploy:

- **Production deploy**: only from `main`
- **Preview deploy**: from pull requests

### 1) Confirm Pages source is GitHub Actions

1. Open the repository on GitHub.
2. Click **Settings**.
3. In the left sidebar, click **Pages**.
4. Under **Build and deployment**:
   - Set **Source** to **GitHub Actions**.
5. Click **Save** if shown.

### 2) Configure production environment protection

1. Go to **Settings** → **Environments**.
2. Open environment **github-pages** (create it if it does not exist).
3. In deployment branch rules:
   - Allow only branch **main**.
4. (Recommended) Add required reviewers for production deployments.
5. Save the environment.

### 3) Configure preview behavior

PR preview deployments are created from pull request branches, not from `main`.

To avoid branch-rule conflicts, this workflow does not assign an environment to the preview deployment job. Keep production protections on `github-pages` and let preview deploy from pull requests.

### 4) Understand workflow behavior in this repository

The workflow is in `.github/workflows/deploy.yml`.

- `push` on `main`:
  - `build` runs
  - `deploy-production` runs (production deploy)
- `pull_request`:
  - `build` runs
  - `deploy-preview` runs (preview deploy)

### 5) Local validation before pushing changes

From the repository root:

```sh
npm ci
npm run lint
npm run build
```

### 6) Daily development flow

1. Pull latest `main`.
2. Create a feature branch.
3. Make your changes.
4. Run local validation (`npm run lint` and `npm run build`).
5. Push branch and open a pull request.
6. Wait for CI checks to finish.
7. Open the preview deployment URL and verify behavior.
8. Merge when everything looks correct.
9. Confirm production deploy after merge to `main`.

### 7) How to verify preview deploy

1. Open the pull request.
2. Open the **Checks** tab.
3. Open the **Deploy to GitHub Pages** workflow run.
4. Confirm:
   - `build` job passed
   - `deploy-preview` job passed
5. Open the deployment URL from the workflow/deployment details.

### 8) How to verify production deploy

1. Merge PR to `main`.
2. Open **Actions**.
3. Open latest **Deploy to GitHub Pages** run for `main`.
4. Confirm:
   - `build` job passed
   - `deploy-production` job passed
5. Open the live site and verify the latest change is visible.

### 9) Troubleshooting quick map

- **Lint/build fails**: run locally with `npm ci`, `npm run lint`, `npm run build` and fix reported errors.
- **Artifact upload fails**: check that build output path is `dist`.
- **Preview deploy blocked**: check repository/organization deployment policies and ensure PR deployments are allowed.
- **Production deploy blocked**: check `github-pages` environment branch rules, approvals, and permissions.

### 10) Maintenance checklist

Monthly or quarterly:

1. Review workflow action versions in `.github/workflows/deploy.yml`.
2. Update to supported major versions when needed.
3. Test updates in a pull request before merging.
