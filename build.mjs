// Builds the QaidApp website into ./public: one layout (header, navigation, footer) around each page body.
// Pages live in ./src/ar.html and ./src/en.html; Arabic is served at the root, English under /en/.
// Each page starts with a marker line holding its file name, title and description:
//   <!-- page: index | title: … | description: … -->
// Images (logo, favicon) are kept as base64 text in ./src/images.json, so the repository holds text files only.
// Photographs are linked from Unsplash's CDN; their ids are listed in IMG calls here and in the page sources.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "public";
const SITE = "https://qaidapp.com";
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "assets"), { recursive: true });
mkdirSync(join(OUT, "en"), { recursive: true });

// assets: css and js as they are, images decoded from base64
for (const f of readdirSync("src/assets")) copyFileSync(join("src/assets", f), join(OUT, "assets", f));
for (const [name, b64] of Object.entries(JSON.parse(readFileSync("src/images.json", "utf8")))) {
  writeFileSync(join(OUT, "assets", name), Buffer.from(b64, "base64"));
}

// photographs: Unsplash (free licence), served from its CDN at the size each place needs
const IMG = (id, w = 1920) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
// banner photograph for each inner page
const BANNER = {
  features: "1589939705384-5185137a7f0f", pricing: "1485083269755-a7b559a4fe5e", guide: "1526045612212-70caf35c14df",
  faq: "1541888946425-d81bb19240f5", download: "1543965860-82ed7d542cc4", contact: "1599995903128-531fc7fb694b",
  privacy: "1485083269755-a7b559a4fe5e", terms: "1485083269755-a7b559a4fe5e", "404": "1599995903128-531fc7fb694b",
};

const T = {
  ar: {
    dir: "rtl", home: "/", other: "en", otherLabel: "English", brand: "قيدآب", tagline: "التدفق النقدي لمشاريعك",
    nav: [["index", "الرئيسية"], ["features", "المزايا"], ["pricing", "الأسعار"], ["guide", "دليل الأوامر"], ["faq", "الأسئلة الشائعة"], ["contact", "تواصل معنا"]],
    cta: "ابدأ تجربتك المجانية", download: "تحميل التطبيق", menu: "القائمة", skip: "انتقل إلى المحتوى",
    topNote: "تجربة مجانية 7 أيام لكل حساب جديد",
    footCta: "جرّب قيدآب 7 أيام مجانًا على مشاريعك الحقيقية",
    footAbout: "قيدآب يسجّل مصروفات مشاريعك الهندسية ودفعات عملائك من رسائل واتساب، ويعرضها في تطبيق وتقارير بالبريد وقائمة أرباح وخسائر.",
    footProduct: "النظام", footHelp: "المساعدة", footLegal: "القانوني",
    help: [["guide", "دليل الأوامر"], ["faq", "الأسئلة الشائعة"], ["download", "تحميل التطبيق"], ["contact", "تواصل معنا"]],
    product: [["features", "المزايا"], ["pricing", "الأسعار"]],
    legal: [["privacy", "سياسة الخصوصية"], ["terms", "شروط الاستخدام"]],
    rights: "© 2026 قيدآب. جميع الحقوق محفوظة.", made: "صُمّم للمقاولين وشركات التنفيذ الهندسي",
  },
  en: {
    dir: "ltr", home: "/en/", other: "ar", otherLabel: "العربية", brand: "QaidApp", tagline: "Project cash flow",
    nav: [["index", "Home"], ["features", "Features"], ["pricing", "Pricing"], ["guide", "Command guide"], ["faq", "FAQ"], ["contact", "Contact"]],
    cta: "Start your free trial", download: "Get the app", menu: "Menu", skip: "Skip to content",
    topNote: "7-day free trial for every new account",
    footCta: "Try QaidApp free for 7 days on your real projects",
    footAbout: "QaidApp records your engineering projects' expenses and client payments from WhatsApp messages, and shows them in an app, emailed reports and a profit and loss statement.",
    footProduct: "Product", footHelp: "Help", footLegal: "Legal",
    help: [["guide", "Command guide"], ["faq", "FAQ"], ["download", "Get the app"], ["contact", "Contact"]],
    product: [["features", "Features"], ["pricing", "Pricing"]],
    legal: [["privacy", "Privacy policy"], ["terms", "Terms of use"]],
    rights: "© 2026 QaidApp. All rights reserved.", made: "Built for contractors and engineering firms",
  },
};
const href = (lang, page) => (lang === "ar" ? "/" : "/en/") + (page === "index" ? "" : page + ".html");
const list = (lang, items) => items.map(([p, label]) => `<li><a href="${href(lang, p)}">${label}</a></li>`).join("");

// inner pages: the plain page head becomes a photographic banner with breadcrumbs
function banner(lang, page, title, body) {
  const t = T[lang];
  const crumbs = `<nav class="crumbs" aria-label="${lang === "ar" ? "مسار الصفحة" : "Breadcrumb"}"><a href="${t.home}">${t.nav[0][1]}</a><span aria-hidden="true">/</span><span>${title}</span></nav>`;
  return body.replace(/<section class="page-head">\s*<div class="wrap">/, () =>
    `<section class="page-head photo" style="--img:url('${IMG(BANNER[page] || BANNER.contact)}')">\n      <div class="wrap">${crumbs}`);
}

function layout(lang, page, meta, body) {
  const t = T[lang];
  const nav = t.nav.map(([p, label]) => `<a href="${href(lang, p)}"${p === page ? ' aria-current="page"' : ""}>${label}</a>`).join("\n        ");
  const canonical = SITE + href(lang, page);
  const contact = href(lang, "contact");
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${t.dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${meta.title}</title>
  <meta name="description" content="${meta.description}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="ar" href="${SITE + href("ar", page)}">
  <link rel="alternate" hreflang="en" href="${SITE + href("en", page)}">
  <meta property="og:title" content="${meta.title}">
  <meta property="og:description" content="${meta.description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${SITE}/assets/logo.png">
  <meta name="theme-color" content="#164E63">
  <link rel="icon" type="image/png" href="/assets/favicon.png">
  <link rel="apple-touch-icon" href="/assets/logo.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preconnect" href="https://images.unsplash.com">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=Readex+Pro:wght@500;600;700&display=swap">
  <link rel="stylesheet" href="/assets/site.css">
</head>
<body data-page="${page}">
  <a class="skip" href="#main">${t.skip}</a>
  <div class="topbar">
    <div class="wrap">
      <a href="mailto:qaidapp.ai@gmail.com"><span class="ico ico-mail" aria-hidden="true"></span>qaidapp.ai@gmail.com</a>
      <span class="hide-s"><span class="ico ico-clock" aria-hidden="true" style="vertical-align:-3px;margin-inline-end:8px"></span>${t.topNote}</span>
      <div class="end">
        <a class="hide-s" href="${href(lang, "download")}"><span class="ico ico-download" aria-hidden="true"></span>${t.download}</a>
        <a class="lang" href="${href(t.other, page)}" hreflang="${t.other}" lang="${t.other}">${t.otherLabel}</a>
      </div>
    </div>
  </div>
  <header class="site-head">
    <div class="wrap">
      <a class="brand" href="${t.home}"><span class="mark" aria-hidden="true"></span><span>${t.brand}<small>${t.tagline}</small></span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav">${t.menu}</button>
      <nav class="nav" id="nav" aria-label="${t.menu}">
        ${nav}
        <a class="btn btn-orange btn-small" href="${contact}">${t.cta}</a>
      </nav>
      <a class="btn btn-orange btn-small head-cta" href="${contact}">${t.cta}</a>
    </div>
  </header>
  <main id="main">
${body}
  </main>
  <footer class="site-foot">
    ${body.includes("cta-photo") ? "" : `<div class="foot-cta"><div class="wrap"><h2>${t.footCta}</h2><a class="btn btn-petrol" href="${contact}">${t.cta}</a></div></div>`}
    <div class="wrap">
      <div class="cols">
        <div><a class="brand" href="${t.home}"><span class="mark" aria-hidden="true"></span><span>${t.brand}<small>${t.tagline}</small></span></a><p>${t.footAbout}</p></div>
        <div><h3>${t.footProduct}</h3><ul>${list(lang, t.product)}</ul></div>
        <div><h3>${t.footHelp}</h3><ul>${list(lang, t.help)}</ul></div>
        <div><h3>${t.footLegal}</h3><ul>${list(lang, t.legal)}<li><a href="mailto:qaidapp.ai@gmail.com">qaidapp.ai@gmail.com</a></li></ul></div>
      </div>
      <div class="legal"><p>${t.rights}</p><p>${t.made}</p></div>
    </div>
  </footer>
  <script src="/assets/site.js" defer></script>
</body>
</html>
`;
}

const pages = [];
for (const lang of ["ar", "en"]) {
  const src = readFileSync(join("src", lang + ".html"), "utf8");
  const marks = [...src.matchAll(/^<!--\s*page:\s*(\S+)\s*\|\s*title:\s*(.*?)\s*\|\s*description:\s*(.*?)\s*-->\r?$/gm)];
  if (!marks.length) throw new Error(`${lang}.html: no page markers`);
  for (const [i, m] of marks.entries()) {
    const page = m[1];
    const body = src.slice(m.index + m[0].length, i + 1 < marks.length ? marks[i + 1].index : src.length).replace(/^\r?\n/, "").trimEnd() + "\n";
    const html = layout(lang, page, { title: m[2], description: m[3] }, banner(lang, page, m[2].split(" | ")[0], body));
    writeFileSync(join(OUT, lang === "ar" ? "" : "en", page + ".html"), html);
    pages.push(href(lang, page));
  }
}
writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join("\n")}
</urlset>
`);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`built ${pages.length} pages`);
