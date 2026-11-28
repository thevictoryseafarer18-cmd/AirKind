# Upload Airkind to GitHub

This package contains the complete source project, including the frontend, Express backend, shared guidance logic, fonts and artwork, tests, dependency lockfile, and configuration templates.

## Upload using the GitHub website

1. Download and extract `airkind-github.zip`.
2. Open the extracted **airkind** folder.
3. Create an empty GitHub repository, or open the repository where you want this project to live. Do not replace unrelated existing files without reviewing them.
4. Choose **Add file → Upload files**. In a brand-new empty repository, use the **uploading an existing file** link instead.
5. Upload **the contents of the airkind folder**, not the ZIP file and not the outer folder itself. `package.json`, `README.md`, and `index.html` should be at the repository root, alongside `src`, `server`, `shared`, `public`, and `tests`.
6. Include `.gitignore` and `.env.example`; your file manager may hide files beginning with a dot.
7. Review the uploaded files, enter a commit message, and choose **Commit changes**.

The ZIP excludes `node_modules`, generated builds, local secrets, browser screenshots, and test results. These are not needed in a source repository.

## Run the project after downloading or cloning it

Requires Node.js 22 or newer. Open a terminal inside the project folder:

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. The assistant works in its clearly labeled guided-preview mode without an API key.

## Enable generative AI

Copy `.env.example` to a new local file named `.env`, set `ANTHROPIC_API_KEY`, and restart the application. You can override `ANTHROPIC_MODEL` with a model available to your account. For deployment, add the key in your hosting provider's server-side environment settings.

**Never upload your real `.env` file or API key to GitHub.** `.gitignore` excludes local environment files while retaining the safe `.env.example` template. GitHub's browser upload flow is not a substitute for reviewing files for secrets.

## Build, test, and deploy

```sh
npm test
npm run build
npm start
```

For end-to-end tests, install Playwright's browser with `npx playwright install --with-deps chromium`, start the development server in another terminal, and run `npm run test:e2e`.

**GitHub stores your code; uploading the repository does not start the application.** Deploy the full app to a Node.js-capable host using:

- Install: `npm ci`
- Build: `npm run build`
- Start: `npm start`
- Port: the host's `PORT` environment variable, or `3000` by default

GitHub Pages serves static files and cannot run this Express backend. The self-contained frontend generated at `dist/index.html` can demonstrate the local guided experience on a static host, but server-backed generative AI and current air-quality estimates require the application server. Do not put an API key in frontend JavaScript to work around this.

See `README.md` for features, privacy boundaries, data sources, impact assumptions, and implementation details.
