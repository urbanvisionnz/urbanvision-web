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
It opens the visitor's email app with a message to stu@urbanvision.org.nz. To capture enquiries
without email (e.g. into a sheet or CRM), add a small Worker script with a POST /api/enquiry route.
