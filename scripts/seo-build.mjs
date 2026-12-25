// After `vite build`: give every public page its own ready-made HTML head, so search
// engines and WhatsApp/LinkedIn link previews see the right title, description,
// share picture and search details without running the app. Also writes
// sitemap.xml and robots.txt.
//
// Pages are written to dist-seo/ as "<page>.html", with a list (dist-seo/keys.txt)
// of the S3 key each one is uploaded to (e.g. "join", "courses/<id>"), because a
// folder cannot hold both a file "courses" and a folder "courses". The deploy
// workflow uploads them with the HTML content type. Nothing here changes what
// visitors see: the app still loads and draws the page as before.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dist = path.join(root, "dist");
const out = path.join(root, "dist-seo");
const SEO = JSON.parse(fs.readFileSync(path.join(root, "src/lib/seoRoutes.json"), "utf8"));
const SITE = SEO.site;
const API = (process.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const abs = (u) => (!u ? `${SITE}${SEO.image}` : /^https?:\/\//.test(u) ? u : `${SITE}${u}`);
const plain = (html) => String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const clip = (s, n = 155) => (s.length > n ? `${s.slice(0, n - 3).trimEnd()}…` : s);

const ORG = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: SEO.brand,
  alternateName: "SOEA",
  url: SITE,
  logo: `${SITE}/school-logo.jpeg`,
  description: SEO.routes["/"].description,
  address: { "@type": "PostalAddress", addressLocality: "Lagos", addressCountry: "NG" },
};

const FAQ = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: SEO.faq.map(([q, a]) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

function courseLd(c, url) {
  const price = Number(c.price || 0);
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: c.title,
    description: clip(plain(c.description), 300) || `${c.title}, an online course from ${SEO.brand}.`,
    url,
    provider: { "@type": "EducationalOrganization", name: SEO.brand, sameAs: SITE },
    offers: {
      "@type": "Offer",
      category: price > 0 ? "Paid" : "Free",
      price,
      priceCurrency: "NGN",
      availability: "https://schema.org/InStock",
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      courseWorkload: "PT2H",
    },
  };
}

const programmeLd = {
  "@context": "https://schema.org",
  "@type": "Course",
  name: "Event Planning Training Programme (Hybrid)",
  description: SEO.routes["/join"].description,
  url: `${SITE}/join`,
  provider: { "@type": "EducationalOrganization", name: SEO.brand, sameAs: SITE },
  offers: [
    { "@type": "Offer", name: "3 months", price: 350000, priceCurrency: "NGN", category: "Paid" },
    { "@type": "Offer", name: "12 months", price: 500000, priceCurrency: "NGN", category: "Paid" },
  ],
  hasCourseInstance: { "@type": "CourseInstance", courseMode: "Blended", startDate: "2027-01-19", location: "Lagos, Nigeria" },
};

function head({ title, description, url, image, ld = [] }) {
  const lines = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:site_name" content="${esc(SEO.brand)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ...ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, "\\u003c")}</script>`),
  ];
  return lines.join("\n    ");
}

const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const START = "<!-- seo:start -->";
const END = "<!-- seo:end -->";
if (!template.includes(START) || !template.includes(END)) {
  throw new Error("index.html needs the <!-- seo:start --> and <!-- seo:end --> markers");
}
const render = (meta) =>
  template.replace(new RegExp(`${START}[\\s\\S]*?${END}`), `${START}\n    ${head(meta)}\n    ${END}`);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const keys = [];
const sitemap = [];
let n = 0;
function page(routePath, meta) {
  const url = `${SITE}${routePath === "/" ? "" : routePath}`;
  const html = render({ ...meta, url, image: abs(meta.image) });
  if (routePath === "/") {
    fs.writeFileSync(path.join(dist, "index.html"), html);
  } else {
    const file = `page-${(n += 1)}.html`;
    fs.writeFileSync(path.join(out, file), html);
    keys.push(`${file} ${routePath.replace(/^\//, "")}`);
  }
  sitemap.push(url);
}

for (const [routePath, r] of Object.entries(SEO.routes)) {
  const ld = routePath === "/" ? [ORG, FAQ] : routePath === "/join" ? [programmeLd, FAQ] : routePath === "/faq" ? [FAQ] : [];
  page(routePath, { title: r.title, description: r.description, ld });
}

// Course pages, from the live course list (skipped if the API cannot be reached).
let courses = [];
if (API) {
  try {
    const res = await fetch(`${API}/api/courses`, { signal: AbortSignal.timeout(15000) });
    const data = await res.json();
    courses = (Array.isArray(data) ? data : data.courses || []).filter(
      (c) => c && c.id && c.title && (c.status === undefined || c.status === "published"),
    );
  } catch (err) {
    console.warn(`seo-build: could not load courses (${err.message}); course pages keep the default head.`);
  }
}
for (const c of courses) {
  const routePath = `/courses/${c.id}`;
  const description = clip(plain(c.description)) || `${c.title}: a self-paced online course from ${SEO.brand}, with a certificate.`;
  const thumb = /^https?:\/\//.test(c.thumbnail || "") ? c.thumbnail : undefined;
  page(routePath, {
    title: `${c.title} Course (Online) | SOEA`,
    description,
    image: thumb,
    ld: [courseLd(c, `${SITE}${routePath}`)],
  });
}

fs.writeFileSync(path.join(out, "keys.txt"), `${keys.join("\n")}\n`);
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap
    .map((u) => `  <url><loc>${esc(u)}</loc><lastmod>${today}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`,
);
fs.writeFileSync(
  path.join(dist, "robots.txt"),
  `User-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /learn/\nDisallow: /my-learning\nDisallow: /my-programme\n\nSitemap: ${SITE}/sitemap.xml\n`,
);
console.log(`seo-build: ${sitemap.length} pages (${courses.length} courses), sitemap.xml and robots.txt written.`);
