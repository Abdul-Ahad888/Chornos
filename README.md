# Cinematic Timeline — Creative Market Template

## Quick Start

```bash
npm install
npm run dev
```

For production:

```bash
npm run build
npm run preview
```

## Customize the Template

Most customization is intentionally centralized in:

`src/config/siteConfig.js`

You can edit:

- Brand name
- Tagline
- SEO title and description
- Loader messages
- Timeline labels
- Timeline headings
- Timeline descriptions
- Final section text
- Credits
- Theme colors
- Social links
- Visual effects

You should not need to modify the animation components for normal customization.

## Performance Controls

If the website needs to run on a lower-powered computer, disable optional effects:

```js
effects: {
  particles: false,
  mouseTrail: false,
  transitionEffects: true,
  reducedMotionSupport: true,
}
```

## Turning the Demo Into Your Own Website

The included timeline content is demo content. Replace the text in `siteConfig.js` with your own:

- Company history
- Brand story
- Portfolio journey
- Product evolution
- Agency milestones
- Personal career
- Future roadmap

## Project Structure

```text
src/
├── config/
│   └── siteConfig.js
├── components/
├── eras/
├── App.jsx
├── main.jsx
└── index.css
```

## Notes

- This template is designed for modern Chromium, Firefox and Safari browsers.
- The project uses React, Vite and GSAP.
- Keep the supplied package versions unless you know you need to upgrade them.
- Always test `npm run build` before deploying.

## Credits

Replace `YOUR NAME` in `src/config/siteConfig.js` with your own name or company.
