// Urban Vision website Worker.
// Static files in ./public are served automatically. This script only handles
// POST /api/enquiry, which emails each enquiry form submission to Urban Vision.

const PLACES = [
  "", "Ngatiawa / Reikorangi Valley", "Wellington", "Porirua", "Whanganui",
  "Horowhenua & Wairarapa", "Auckland", "Somewhere else",
];
const INTERESTS = [
  "Finding out more", "Joining a team",
  "Christian community on the edges", "Visiting the monastery",
];
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

// Remove line breaks and control characters from single-line fields.
const oneLine = (v, max) =>
  String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/enquiry") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);

    // Only accept submissions from this site's own pages.
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== url.host) return json({ ok: false, error: "Forbidden" }, 403);

    const raw = await request.text();
    if (raw.length > 10000) return json({ ok: false, error: "Too long" }, 413);

    let d;
    try { d = JSON.parse(raw); } catch { return json({ ok: false, error: "Bad request" }, 400); }

    // Spam checks: a hidden field people never fill in, and a minimum time on the page.
    if (d.company) return json({ ok: true });
    if (typeof d.elapsed === "number" && d.elapsed < 3000) return json({ ok: true });

    const name = oneLine(d.name, 100);
    const email = oneLine(d.email, 200);
    const place = PLACES.includes(d.place) ? d.place : "";
    const interests = Array.isArray(d.interests) ? d.interests.filter((i) => INTERESTS.includes(i)) : [];
    const message = String(d.message ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 4000);

    if (!name) return json({ ok: false, field: "name", error: "Please enter your name." }, 400);
    if (!EMAIL_RE.test(email)) return json({ ok: false, field: "email", error: "Please enter a valid email address." }, 400);

    const text = [
      "New enquiry from the Urban Vision website",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Interested in: ${interests.join(", ") || "Not specified"}`,
      `Nearest place: ${place || "Not sure yet"}`,
      "",
      message || "(No message)",
      "",
      "Reply to this email to answer them directly.",
    ].join("\n");

    try {
      await env.EMAIL.send({
        from: { email: env.ENQUIRY_FROM, name: "Urban Vision website" },
        to: env.ENQUIRY_TO,
        replyTo: { email, name },
        subject: `Website enquiry from ${name}`,
        text,
      });
      return json({ ok: true });
    } catch (err) {
      console.error("Enquiry email failed", err && err.code, err && err.message);
      return json({ ok: false, error: "send_failed" }, 502);
    }
  },
};
