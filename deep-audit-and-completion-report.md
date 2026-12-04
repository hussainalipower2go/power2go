# ATMOCE recreation — deep audit and completion report

Audit date: 3 December 2026

## Reference audit

The public reference was checked at https://www.atmoce.com/en. Its information architecture exposes Products, Homeowners, Business Owners, Installers, Support, and Explore, with 22 linked English routes plus Privacy Policy and Legal Disclaimer. The homepage content is organized as a hero, four-state narrative story, energy-future panel, Microinverter panel, Combiner/Gateway cards, Atmoce Cloud & Atmozen App, support cards, and footer.

The reference uses a fixed desktop header, a full-screen mobile accordion menu, responsive section heights, video-led hero/product storytelling, scroll-triggered fades, a language selector, account affordance, cookie notice, and a multi-column footer. This project uses its local media assets; any additional reference media should be owned or licensed for use.

## Completed in this project

- Migrated the recreation from a single HTML/CSS/JS page to a Next.js 14 App Router application with reusable Header, mobile navigation, route view, calculator, forms, cards, and Footer components.
- Configured native Next.js build output for Vercel deployment and its built-in image optimization.
- Recreated the supplied desktop header states: Products mega-menu grid, audience dropdowns, active green underline, complete language selector list with selected checkmark, and Account sign-in popover.

- Rechecked the full public navigation map and kept every audited route reachable through the hash router.
- Added working footer links for products, audiences, support, explore, and legal pages.
- Added a functional account affordance that routes to Contact Us until an authenticated account service is supplied.
- Added locale selector buttons with active-state and accessible language label behavior. Translation content remains English until approved translations are provided.
- Persisted cookie accept/reject choice in local storage so the banner does not reappear on every refresh.
- Added a working planning calculator on Find Solutions/System builder with client-side kW estimate and a clear planning-only disclaimer.
- Kept contact and partner forms keyboard-accessible with required name/email validation and a success state that does not pretend to send data.
- Preserved responsive desktop/mobile layout, mobile navigation, scroll reveal, reduced visual density on small screens, and back-to-top behavior.
- Added this report so the remaining integration work is explicit.

## Remaining integration items

1. Replace remaining placeholder media slots with assets that you own or are licensed to use (hero video, product render, app artwork, support imagery).
2. Supply approved translated copy if the locale selector should switch languages rather than only indicate the selected locale.
3. Connect contact/partner forms to a real endpoint, spam protection, consent text, and success/error telemetry.
4. Connect calculator assumptions to your approved engineering model; the current output is intentionally a rough planning estimate.
5. Connect the repository to Vercel to deploy; no hosting account or credentials were used during setup.
6. Run final screenshot comparison at the target desktop and mobile viewports after the licensed media is available.

## Verification

- `npm run build` passes with the native Next.js output.
- The production build generates the homepage and all configured routes.
- `npx tsc --noEmit` passes.
