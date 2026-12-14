# Urban Vision — one-page site (UV3)

A single-page site: `public/index.html` plus its images and fonts. No build step.

## Preview locally
    cd public && python3 -m http.server 8000
Then open http://localhost:8000

## Deploy to Cloudflare Workers
1. Open `wrangler.jsonc` and set `"name"` to your Worker's name (e.g. `red-grass-96f3`), or it is set to `urbanvision-web`, the Worker connected to this repo.
2. From the repository root:
       npx wrangler login
       npx wrangler deploy
3. In the Cloudflare dashboard → your Worker → Settings → Domains & Routes, add `urbanvision.org.nz`.

## Editing
- Font: Fjalla One (SIL Open Font License, `public/fonts/fjalla-one-OFL.txt`), self-hosted.
- Copy lives directly in `public/index.html`.
- Textures and places are arrays near the bottom of the file (search for `const tex=` and `const places=`).
- Colour schemes: the `[data-scheme=…]` lines at the top of the file, and the `schemes` array in the script.
- Add photos to `public/img/` as .webp (around 1800px on the long edge) and reference them as `img/name.webp`.

## The enquiry form
The form posts to `/api/enquiry`, handled by `src/worker.js`, which emails each enquiry
through Cloudflare Email Service. The visitor's address is set as the reply-to, so Stu can reply directly.

- Recipient and sender are set in `wrangler.jsonc` (`ENQUIRY_TO`, `ENQUIRY_FROM`).
  The recipient must be a **verified destination address** in Cloudflare (Email Service → Email Routing →
  Destination addresses), and must also be listed in `send_email.allowed_destination_addresses`.
- The sender must be on the onboarded sending domain (urbanvision.org.nz).
- Spam protection: a hidden "company" field and a 3-second minimum time on the page.
- If sending fails, the page falls back to opening the visitor's email app.
- Delivery logs: Cloudflare dashboard → Compute → Email Service → Email Sending.
