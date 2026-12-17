# Yen Nails N Spa: demo site

Demo website concept for **Yen Nails N Spa**, 609 E University Ave Ste 100, Georgetown, TX 78626, (512) 869-2620. Google: 4.5 from 195 reviews. No website, checked 2026-12-17 (Yelp, directories only).

## Pain points it answers
- No service or price menu online: tabbed **service menu** (hands, feet, enhancements, extras).
- No booking link: appointment request form (service, day, time of day, favorite tech).
- Relocated in 2018 and old directory info still floats around: a "heads up, we're at Suite 100" note and schema.org address.
- Reviews say "call ahead": walk-ins note and live open/closed status (closed Tuesdays).

## Look
Polish bottles: Gloock + Karla, porcelain, deep plum, polish pinks and jewel tones. Arched salon photo hero.

## Photos
Salon interior, panorama and a gel manicure from the public Google Maps listing. Swap for the owner's own or get permission before launch.

## To confirm (marked * on the site)
- **All prices** (placeholders); 10+ years; complimentary drink; walk-in policy; how bookings get confirmed.

## Built in
- **Live open/closed status** and today highlighted in the hours table, computed in Central Time. The owner edits one file: `data/hours.json` (holidays and a banner notice go there too).
- **Motion:** staggered scroll reveals and count-up numbers, all switched off under `prefers-reduced-motion`.
- **Accessibility:** semantic landmarks, skip link, keyboard menu (Escape closes), labelled form with inline errors, AA contrast. axe-core scan: 0 violations on desktop and mobile.
- **Security:** strict Content-Security-Policy (no inline script/style, no third-party hosts), self-hosted fonts (OFL licenses in `assets/fonts/`), headers in `_headers` (Netlify/Cloudflare) and `vercel.json`. The form has a honeypot and client-side checks; it is demo-only and sends nothing. Wire it to a real endpoint and validate on the server before launch.

Plain HTML, CSS and JS, no build step. Preview with `python3 -m http.server` and open http://localhost:8000.
