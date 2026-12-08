# SHQ Legal — Live Prototype

Static site (HTML, CSS, JS, images). No build step.

## Deploy on Vercel
- Drag-and-drop: open vercel.com/new, choose "Deploy" from an uploaded folder, and drop this folder (or the zip).
- CLI: `npm i -g vercel`, then run `vercel --prod` inside this folder. Framework preset: "Other". Build command: none. Output directory: `.`

## Pages
- `index.html` Homepage
- `about.html` About Us
- `practice-areas.html` Practice Areas
- `our-people.html` Our People
- `profile.html?p=lynda` Individual profile (any slug: gbeminiyi, samuel, lynda, donna, uchechukwu, gideon, faith, busola, tosin, ibioku, princewill)
- `careers.html` Careers
- `practice.html?p=capital-markets` Practice area page (slugs: capital-markets, financial-services, corporate-commercial, employment, mergers-acquisitions, fintech-digital-assets, real-estate-infrastructure, regulatory-government-relations)

The Nexus newsletter pop-up shows once per visitor. Add `?popup=reset` to a page address to see it again.
