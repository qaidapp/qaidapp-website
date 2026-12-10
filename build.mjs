// Builds the QaidApp website into ./public: one layout (header, navigation, footer) around each page body.
// Pages live in ./src/ar.html and ./src/en.html; Arabic is served at the root, English under /en/.
// Each page starts with a marker line holding its file name, title and description:
//   <!-- page: index | title: … | description: … -->
// Images (logo, favicon) are kept as base64 text in ./src/images.json, so the repository holds text files only.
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

const T = {
  ar: {
    dir: "rtl", home: "/", prefix: "", other: "en", otherLabel: "English", brand: "قيدآب", tagline: "التدفق النقدي لمشاريعك",
    nav: [["index", "الرئيسية"], ["features", "المزايا"], ["guide", "دليل الأوامر"], ["faq", "الأسئلة الشائعة"], ["download", "تحميل التطبيق"], ["contact", "تواصل معنا"]],
    menu: "القائمة", skip: "انتقل إلى المحتوى",
    footAbout: "قيدآب يسجّل مصروفات مشاريعك الهندسية ودفعات عملائك من رسائل واتساب، ويعرضها في تطبيق وتقارير بالبريد.",
    footProduct: "النظام", footHelp: "المساعدة والقانوني",
    legal: ["privacy", "سياسة الخصوصية"], terms: ["terms", "شروط الاستخدام"],
    rights: "© 2026 قيدآب. جميع الحقوق محفوظة.",
  },
  en: {
    dir: "ltr", home: "/en/", prefix: "en/", other: "ar", otherLabel: "العربية", brand: "QaidApp", tagline: "Project cash flow",
    nav: [["index", "Home"], ["features", "Features"], ["guide", "Command guide"], ["faq", "FAQ"], ["download", "Get the app"], ["contact", "Contact"]],
    menu: "Menu", skip: "Skip to content",
    footAbout: "QaidApp records your engineering projects' expenses and client payments from WhatsApp messages, and shows them in an app and in emailed reports.",
    footProduct: "Product", footHelp: "Help and legal",
    legal: ["privacy", "Privacy policy"], terms: ["terms", "Terms of use"],
    rights: "© 2026 QaidApp. All rights reserved.",
  },
};
const href = (lang, page) => (lang === "ar" ? "/" : "/en/") + (page === "index" ? "" : page + ".html");

function layout(lang, page, meta, body) {
  const t = T[lang], o = T[t.other];
  const nav = t.nav.map(([p, label]) => `<a href="${href(lang, p)}"${p === page ? ' aria-current="page"' : ""}>${label}</a>`).join("\n        ");
  const footNav = t.nav.slice(1).map(([p, label]) => `<li><a href="${href(lang, p)}">${label}</a></li>`).join("");
  const canonical = SITE + href(lang, page);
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
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=Readex+Pro:wght@500;600;700&display=swap">
  <link rel="stylesheet" href="/assets/site.css">
</head>
<body>
  <a class="skip" href="#main">${t.skip}</a>
  <header class="site-head">
    <div class="wrap">
      <a class="brand" href="${t.home}"><span class="mark" aria-hidden="true"></span><span>${t.brand}<small>${t.tagline}</small></span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav">${t.menu}</button>
      <nav class="nav" id="nav" aria-label="${t.menu}">
        ${nav}
        <a class="lang" href="${href(t.other, page)}" hreflang="${t.other}" lang="${t.other}">${t.otherLabel}</a>
      </nav>
    </div>
  </header>
  <main id="main">
${body}
  </main>
  <footer class="site-foot">
    <div class="wrap">
      <div class="cols">
        <div><a class="brand" href="${t.home}"><span class="mark" aria-hidden="true"></span><span>${t.brand}</span></a><p>${t.footAbout}</p></div>
        <div><h3>${t.footProduct}</h3><ul>${footNav}</ul></div>
        <div><h3>${t.footHelp}</h3><ul><li><a href="${href(lang, t.legal[0])}">${t.legal[1]}</a></li><li><a href="${href(lang, t.terms[0])}">${t.terms[1]}</a></li><li><a href="mailto:qaidapp.ai@gmail.com">qaidapp.ai@gmail.com</a></li></ul></div>
      </div>
      <p class="legal">${t.rights}</p>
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
    const html = layout(lang, page, { title: m[2], description: m[3] }, body);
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
