# Airkind
### Breathe better. Live lighter.

A responsive, family-focused assistant for navigating winter smog and urban air pollution. Built with React, Vite, and an Express API, with locally bundled fonts and an original neighborhood illustration.

## Upload to GitHub

For step-by-step upload and deployment instructions, see [GITHUB_UPLOAD.md](GITHUB_UPLOAD.md). Upload the extracted project contents, not the ZIP archive. Never commit your real `.env` file or API key.

## Run it

Requires Node.js 22 or newer.

```sh
npm install
npm run dev
```

The application runs on port **3000**, bound to `0.0.0.0` for the Arena live preview. Frontend API requests use same-origin relative URLs.

```sh
npm test          # Guidance and safety tests
npm run test:e2e # Browser tests; start the application first
npm run build   # Build the production application
npm start       # Serve the production build and API
```

For browser tests on a fresh machine, first run `npx playwright install --with-deps chromium`.

## What works

- **Personalized dashboard:** choose from six supported cities; set household priorities, transport, one-way trip distance, budget, and purifier access.
- **Daily plans:** contextual recommendations, practical steps, direct-impact explanations, checkmarks, custom actions, time-of-day filters, and a downloadable text plan.
- **Air assistant:** multi-turn chat, suggested prompts, copyable responses, reference links, and urgent-symptom escalation.
- **A useful guidebook:** six practical indoor-air, transport, respirator, and family guides; search, category filters, and persistent bookmarks.
- **Community inspiration:** clearly labeled example initiatives, private pledges, and privately saved custom ideas. No public posting or real participant counts.
- **Honest impact estimates:** the trip calculation, its baseline, and its limitations are visible. No invented health percentages or promised change in city AQI.
- **Responsive, keyboard-friendly interface:** desktop/tablet/mobile navigation, labeled controls, visible focus styles, focus-trapped dialogs, Escape-to-close, and reduced-motion support.

## Enable generative AI

Without a key, the assistant is a **guided preview**. It uses curated, context-aware guidance, not an LLM. This distinction is shown in the interface and on each response.

1. Copy `.env.example` to `.env`.
2. Set `ANTHROPIC_API_KEY` on the server.
3. Optionally change `ANTHROPIC_MODEL` to a model available to your account. The default is `claude-opus-5`.
4. Restart the application to load the environment configuration.

The key is never sent to the browser. Do not use a `VITE_` prefix for secrets. The server validates inputs, limits message sizes, applies a basic in-memory request limit, and falls back to explicitly labeled guided advice if the provider is unavailable. Urgent-symptom prompts receive the direct safety response immediately.

**Generation has not been tested with a live provider key in this workspace.** The guided mode and application/API integration have been tested. A production launch should add authentication, durable abuse controls, privacy/security review, observability, and clinical/content review appropriate to the intended deployment.

## Air-quality data: what the numbers mean

The default readings are **illustrative winter scenarios**, not current measurements or forecasts. Supported preview locations: New Delhi, Gurugram, Mumbai, Bengaluru, London, and New York.

From the air-card details, users can explicitly request a current city-level **Open-Meteo / CAMS model estimate**. This is not a street-level monitoring station. Current model estimates always use **US AQI**; the interface explains that its category boundaries are different from **India AQI**. The reading's mode, source, timestamp, and scale are disclosed. A failed request preserves the previous snapshot and shows an error instead of silently inventing data.

Open-Meteo's air-quality API is used without an API key. Check its usage terms and commercial licensing requirements before deploying commercially. Data attribution: CAMS ENSEMBLE / CAMS Global atmospheric composition forecasts, via Open-Meteo.

## Impact assumptions

A one-way solo-car-to-transit substitution uses illustrative factors:

- Solo car: `0.17 kg CO₂ / vehicle-km`
- Transit: `0.04 kg CO₂ / passenger-km`
- Potential saving: `one-way km × (0.17 − 0.04)`

These are explicitly labeled planning assumptions, **not local measured factors**. Results depend on occupancy, vehicles, and electricity supply, and exclude lifecycle emissions. Existing transit, walking/cycling, and work-from-home routines are not assigned invented additional savings. Checkmarks are self-reported. Carbon impact is distinguished from particle exposure and city AQI.

## Privacy and health boundaries

Preferences, completed actions, guide bookmarks, custom steps, and community pledges are stored in this browser's `localStorage`. Chat messages are held in tab memory and sent to the application server when submitted. When generative mode is enabled, relevant messages and household context are also sent to the AI provider; the household name is excluded from the preference context. The application itself does not persist chat messages on the server. Provider retention policies are separate.

No precise geolocation, personal medical records, community addresses, or children's schedules are requested. Clear the site's browser data to remove local preferences and saved items.

Guidance is general education, not diagnosis, treatment, or a guarantee of safety. It prioritizes source control, appropriate filtration, reduced exposure during high pollution, safe ventilation and temperature, and clinician/local-authority advice. The app does not recommend ozone generators, treat plants as air filters, suggest vigorous outdoor cycling during severe pollution, or invent an indoor PM reduction.

## Sources

- EPA, indoor-air and smoke guidance: https://www.epa.gov/emergencies-iaq/wildfires-and-indoor-air-quality-iaq
- EPA, high particle-pollution exposure: https://www.epa.gov/pmcourse/patient-exposure-and-high-particle-pollution-events
- CPCB, India AQI categories: https://cpcb.nic.in/aqi_report.php
- AirNow, US AQI basics: https://www.airnow.gov/aqi/aqi-basics/
- Open-Meteo air-quality API: https://open-meteo.com/en/docs/air-quality-api

## Files

```text
src/App.jsx              App state, navigation, preferences, and API integration
src/components/          Dashboard, chat, plans, guides, community, and dialogs
src/styles/              Responsive design system
src/assets/              Locally bundled illustration and variable fonts
shared/airkind.js        City scenarios, plans, guidance, and source references
server/index.js          Express API, optional AI provider, and current air estimates
server/guidance.test.js  Unit tests
tests/airkind.spec.js     End-to-end browser tests
```

The production `dist/index.html` is a self-contained frontend with inline assets. Open it to explore the locally guided experience; server-backed AI and current air estimates require running the application server. Its guided fallback stays usable even when the backend is unavailable.

Font assets: **DM Sans** and **Manrope**, distributed under the SIL Open Font License. License copies are included in `public/licenses/`. Interface icons: Lucide. Neighborhood artwork: generated for this application.
