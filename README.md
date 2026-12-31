# AstroBeat — Cinematic Website Redesign

## Update the existing GitHub Pages site

1. Download/unzip this package.
2. In the existing **MythicGhoul/AstroBeat** GitHub repository, upload the **contents** of this ZIP to the repository root (including the complete `media/` directory). Preserve the directory structure.
3. Replace existing files with matching names. **Do not delete the existing image assets**, including `logo.png`, `gameplay1.png`, `gameplay2.png`, `gameplay3.png`, `gameplay5.png` and `background.jpg`. They are reused from the existing published website; the previous layout update ZIP did not contain the original images.
4. Commit to the existing publishing branch. GitHub Pages should redeploy automatically; allow it time to update. Homepage: https://mythicghoul.github.io/AstroBeat/ — privacy: https://mythicghoul.github.io/AstroBeat/privacy.html

Keep the previous ZIP as your rollback, or use GitHub commit history. No Unity source, player files, credentials or signing keys are needed on the website.

## Includes
- New cinematic full-width home, shared simplified navigation on all original pages, responsive layouts and original branding.
- Silent actual gameplay footage background, with a pause/play control and a static poster fallback. On small screens, reduced-motion settings, or data-saving connections, motion is opt-in.
- Foundry selector with four recorded previews; Titan attack details; a recorded soundtrack/gameplay audio sample with browser playback and live spectrum.
- Real gameplay/Titan clips, two click-to-load external trailers, current development highlights and links to all existing detail pages.
- Website ambience selector (local display preference only) and Windows/Android downloads.
- Privacy policy route and existing disclosures retained, with a note about locally stored visual preferences.

The Foundry and Titan selectors are informational previews, **not a playable 3D ship builder or game simulation**. New media comes from existing AstroBeat recordings, and feature availability depends on edition. The public demo and the development footage may differ.

## Test locally
Use a local HTTP server from the extracted repository root, e.g. `python -m http.server 8000`, then open `http://localhost:8000/`. The updated package reuses the previous website image assets. With only this patch extracted, the logo shows a fallback wordmark and existing gallery images may be absent. Merge with your current repository for the complete site. No autoplay audio or analytics code is added; YouTube is contacted only on trailer playback.

## Privacy policy
The original policy is based on provided development source and should still be checked against the final published Android app, actual SDKs, permissions, network behavior, data safety declaration and support/contact practices. The website now stores only the selected visual ambience using browser local storage. The original policy is not a legal compliance certification.
