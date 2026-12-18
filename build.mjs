import fs from "node:fs";
import { marked } from "marked";
import katex from "katex";
import PDF from "pdfkit";

const read = (path) => fs.readFileSync(path, "utf8");
const data = (name) => JSON.parse(read("content/" + name + ".json"));
const p = data("profile"),
  research = data("research"),
  life = data("personal"),
  projects = data("projects");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
const output = (path, body) => {
  fs.mkdirSync("dist" + path.slice(0, path.lastIndexOf("/") + 1), {
    recursive: true,
  });
  fs.writeFileSync("dist" + path, body);
};
fs.rmSync("dist", { recursive: true, force: true });
fs.cpSync("public", "dist", { recursive: true });
fs.copyFileSync(
  "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  "dist/inter.woff2",
);
fs.copyFileSync(
  "node_modules/@fontsource-variable/inter/LICENSE",
  "dist/inter-license.txt",
);
fs.copyFileSync("node_modules/lucide-static/LICENSE", "dist/icons-license.txt");
fs.cpSync("node_modules/katex/dist/fonts", "dist/fonts", { recursive: true });
fs.copyFileSync("node_modules/katex/dist/katex.min.css", "dist/math.css");
const icon = (name) =>
  read("node_modules/lucide-static/icons/" + name + ".svg").replace(
    "<svg",
    '<svg aria-hidden="true"',
  );
const urls = [];
const translations = data("zh-TW");
for (const locale of ["en", "zh-TW"]) {
  const zh = locale === "zh-TW";
  const t = (text) =>
    zh && Object.hasOwn(translations, text) ? translations[text] : text;
  const localPath = (path) =>
    zh && path.startsWith("/") && !path.startsWith("//") && path.endsWith("/")
      ? "/zh-tw" + path
      : path;
  const localized = (name) =>
    JSON.parse(read("content/" + name + ".json"), (_, value) =>
      typeof value === "string" ? t(value) : value,
    );
  const p = localized("profile"),
    projects = localized("projects"),
    research = localized("research"),
    life = localized("personal");
  const link = (url, title) =>
    `<a class="more" href="${localPath(url)}">${t(title)} ${icon("arrow-right")}</a>`;
  const nav = ["Home", "Experience", "Projects", "Research", "Personal", "CV"];
  const route = (n) => (n === "Home" ? "/" : "/" + n.toLowerCase() + "/");
  function page(
    title,
    body,
    {
      path = route(title),
      section = title,
      desc = p.intro,
      lang = "en",
      image = "/range.webp",
    } = {},
  ) {
    const missing = path === "/404.html";
    const full =
      title === "Home"
        ? p.name + " · " + t("Computer Science at NTU")
        : t(title) + " · " + p.name;
    const chinesePath = "/zh-tw" + path;
    const current = zh ? chinesePath : path;
    if (!missing) urls.push(p.url + current);
    output(
      current + (missing ? "" : "index.html"),
      `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(t(desc))}">
<link rel="alternate" hreflang="en" href="${p.url + path}">
<link rel="alternate" hreflang="zh-TW" href="${p.url + chinesePath}">
<meta property="og:locale" content="${zh ? "zh_TW" : "en_US"}">
<link rel="canonical" href="${p.url + current}"><link rel="icon" href="/icon.svg">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(t(desc))}">
<meta property="og:type" content="${lang !== "en" || (path.startsWith("/personal/") && title !== "Personal") ? "article" : "website"}">
<meta property="og:url" content="${p.url + current}"><meta property="og:image" content="${p.url + image}">
${missing && !zh ? '<script>if (location.pathname.startsWith("/zh-tw/") && location.pathname !== "/zh-tw/404.html") location.replace("/zh-tw/404.html")</script>' : ""}
<script src="/theme.js"></script><link rel="stylesheet" href="/style.css">${body.includes('class="katex') ? '<link rel="stylesheet" href="/math.css">' : ""}</head>
<body><a class="skip" href="#main">${t("Skip to content")}</a>
<header><div class="wrap bar"><a class="brand" href="${localPath("/")}"><img src="/icon.svg" alt="" width="39" height="34">${p.name}</a>
<nav id="nav" aria-label="${t("Main")}">${nav.map((n) => `<a href="${localPath(route(n))}" ${section === n ? 'aria-current="page"' : ""}>${t(n)}</a>`).join("")}</nav>
<div class="languages" role="group" aria-label="${t("Language")}">
<a lang="en" hreflang="en" href="${path}" ${zh ? "" : 'aria-current="true"'}>EN</a>
<a lang="zh-TW" hreflang="zh-TW" href="${chinesePath}" ${zh ? 'aria-current="true"' : ""}>中文</a>
</div>
<button id="theme" aria-label="${t("Dark mode")}">${icon("moon") + icon("sun")}</button>
<button id="menu" aria-label="${t("Navigation menu")}" aria-expanded="false" aria-controls="nav">${icon("menu") + icon("x")}</button></div></header>
<main id="main" class="${title === "Home" ? "" : "wrap inner"}">${body}</main>
<footer class="wrap bar"><span>© ${p.name}</span>${social()}</footer></body></html>`,
    );
  }
  function social() {
    return Object.entries(p.links)
      .filter(([, url]) => url)
      .map(
        ([name, url]) =>
          `<a href="${url}">${t(name)} ${icon("arrow-up-right")}</a>`,
      )
      .join("");
  }
  const download = `<a class="button" download href="/cv.pdf">${icon("download")} ${t("Download CV")}</a>`;
  const heading = (name, url, label = "View all") =>
    `<div class="bar heading"><h2>${t(name)}</h2>${url ? link(url, label) : ""}</div>`;
  const tags = (items) =>
    items?.length
      ? `<div class="tags">${items.map((t) => `<span>${t}</span>`).join("")}</div>`
      : "";
  const list = (items) =>
    items?.length
      ? `<ul>${items.map((t) => `<li>${t}</li>`).join("")}</ul>`
      : "";
  const related = (links) =>
    Object.entries(links || {})
      .map(([name, url]) => link(url, name))
      .join(" ");
  function entry(e, brief = false) {
    return `<div class="entry"><div class="symbol">${icon(e.icon || "graduation-cap")}</div><div>
 <h3>${e.position}${brief && e.description === t("Data Structures") ? " · " + e.description : ""}</h3>${e.organization}
 ${brief ? "" : `<small>${[e.period, e.location].filter(Boolean).join(" · ")}</small>${e.description ? "<p>" + e.description + "</p>" : ""}${list(e.responsibilities)}${list(e.achievements)}${tags(e.stack)}${related(e.links)}`}</div></div>`;
  }
  const cards = (items, tag = "h3") =>
    `<div class="cards">${items.map((a) => `<a href="${localPath("/projects/" + a.slug + "/")}"><img loading="lazy" src="${a.image}" alt="${esc(a.alt)}"><small>${a.status || t("Status pending")} ${a.period || ""}</small><${tag}>${a.title} ${icon("arrow-up-right")}</${tag}><p>${a.description}</p>${tags(a.stack)}</a>`).join("")}</div>`;
  const rows = (items) =>
    items
      .map(
        (a) =>
          `<div class="row"><span>${a.date || a.label || ""}</span><div>${a.url ? `<a href="${localPath(a.url)}">${a.title} ${icon("arrow-up-right")}</a>` : a.title}${a.description ? "<p>" + a.description + "</p>" : ""}</div></div>`,
      )
      .join("");
  const skills = Object.entries({
    ...p.skills,
    "Technical interests": research.interests,
  }).filter(([, v]) => v.length);
  const resume =
    heading("Education") +
    entry(p.education) +
    heading("Professional & academic experience") +
    p.experience.map((e) => entry(e)).join("") +
    heading("Technical skills & interests") +
    skills.map(([k, v]) => `<h3>${t(k)}</h3>${tags(v)}`).join("");
  page(
    "Home",
    `${p.underConstruction ? `<aside class="notice"><div class="wrap"><strong>${t("Under Construction")}</strong> ${t("I’m still building this website. Some sections are incomplete and may change.")}</div></aside>` : ""}
<div class="hero"><div class="wrap intro"><div>
<h1>${t("Hi, I’m ")}<em>${p.name}</em>${zh ? "。" : "."}</h1><p>${p.intro.replace(p.education.organization, "<strong>" + p.education.organization + "</strong>")}</p>
<div class="actions">${download}${social()}</div></div>
<img class="portrait" src="${p.photo}" alt="${esc(p.alt)}"></div></div>
<div class="wrap"><div class="columns"><section>${heading("Selected Experience", "/experience/")}${p.experience
      .slice(0, 2)
      .map((e) => entry(e, true))
      .join("")}</section>
<section>${heading("Recent Updates")}${rows(p.updates.slice(0, 3))}</section></div>
<section class="featured">${heading("Featured Projects", "/projects/")}${cards(projects.filter((a) => a.featured !== false).slice(0, 3))}</section>
<section class="beyond"><h2>${t("Beyond computer science")}</h2><p>${life.about}</p>${link("/personal/", "Explore Personal")}</section></div>`,
  );
  page("Experience", `<h1>${t("Experience")}</h1>` + resume, {
    desc: "Education, teaching and research experience at NTU and Academia Sinica.",
  });
  page(
    "CV",
    `<h1>${t("Curriculum vitae")}</h1>` +
      download +
      resume +
      heading("Projects") +
      rows(projects.map((a) => ({ ...a, url: "/projects/" + a.slug + "/" }))),
    { desc: p.name + t(" — education, experience and selected projects.") },
  );
  page("Projects", `<h1>${t("Projects")}</h1>` + cards(projects, "h2"), {
    desc: projects.map((a) => a.title).join(zh ? "、" : ", "),
  });
  const group = (title, items) =>
    items.length ? heading(title) + rows(items) : "";
  page(
    "Research",
    `<h1>${t("Research")}</h1>` +
      heading("Research interests") +
      tags(research.interests) +
      heading("Research experience") +
      p.experience
        .filter((e) => e.research ?? e.position.includes(t("Research")))
        .map((e) => entry(e))
        .join("") +
      heading("Ongoing research projects") +
      cards(research.ongoing.map((id) => projects.find((a) => a.slug === id))) +
      group("Publications", research.publications) +
      group("Research notes", research.notes),
    { desc: projects.find((a) => a.slug === "basketball")?.description },
  );
  function markdown(source) {
    return marked.parse(
      source.replace(
        /^\$\$\s*\n([\s\S]*?)\n\$\$$/gm,
        (_, tex) =>
          '<div class="formula">' +
          katex.renderToString(tex, { displayMode: true }) +
          "</div>",
      ),
    );
  }
  for (const a of projects) {
    const translatedFile = "content/projects/" + a.slug + ".zh-TW.md";
    const file =
      zh && fs.existsSync(translatedFile)
        ? translatedFile
        : "content/projects/" + a.slug + ".md";
    page(
      a.title,
      `<article>${link("/projects/", "All projects")}<h1>${a.title}</h1><small>${a.status || t("Status pending")} ${a.period || ""}</small><p>${a.description}</p>${tags(a.stack)}${related(a.links)}<img src="${a.image}" alt="${esc(a.alt)}">${list(a.highlights)}${fs.existsSync(file) ? markdown(read(file)) : ""}</article>`,
      {
        path: "/projects/" + a.slug + "/",
        section: "Projects",
        desc: a.description,
      },
    );
  }

  const posts = [];
  for (const file of fs
    .readdirSync("content/posts")
    .filter((f) => f.endsWith(".md"))) {
    const [meta, ...rest] = read("content/posts/" + file).split(/^---\s*$/m);
    const a = JSON.parse(meta),
      source = rest.join("---");
    if (a.draft) continue;
    const path = "/personal/" + file.slice(0, -3) + "/";
    const minutes = Math.max(
      1,
      Math.ceil(
        (
          source.match(
            /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[\w]+/gu,
          ) || []
        ).length / 225,
      ),
    );
    const info = `<small>${a.date} · ${a.category} · ${zh ? "閱讀時間約 " + minutes + " 分鐘" : minutes + " min read"}</small>`;
    const cover = a.cover
      ? `<img loading="lazy" src="${a.cover}" alt="${esc(a.alt)}">`
      : "";
    posts.push({
      ...a,
      html: `<a lang="${a.lang}" class="post" href="${localPath(path)}">${cover}<div>${info}<h3>${a.title}</h3>${a.excerpt}</div></a>`,
    });
    page(
      a.title,
      `<article lang="${a.lang}">${link("/personal/", "Personal")}<h1>${a.title}</h1>${info}${tags(a.tags)}${cover}${markdown(source)}</article>`,
      {
        path,
        section: "Personal",
        desc: a.excerpt,
        lang: a.lang,
        image: a.cover || undefined,
      },
    );
  }
  const gallery = life.photos
    .map(
      (a) =>
        `<figure><a href="${a.src}"><img loading="lazy" src="${a.src}" alt="${esc(a.alt)}"></a><figcaption>${a.caption}<small>${[a.date, a.location].filter(Boolean).join(" · ")}</small></figcaption></figure>`,
    )
    .join("");
  page(
    "Personal",
    `<div class="journal"><small>${t("Personal / About me beyond CS")}</small><h1>${t("Life beyond CS")}</h1><p>${life.about}</p></div>
${!zh ? '<p class="journal-note">Most of my journal entries and stories about daily life will likely be in Mandarin, written in Traditional Chinese.</p>' : ""}
${heading("Journal & reflections")}${
      posts
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((a) => a.html)
        .join("") || `<p>${t("No journal entries yet.")}</p>`
    }
<div class="columns"><section>${heading("Sports")}${life.sports}${rows(life.records)}</section><section>${heading("Music")}${life.music}</section></div>
${heading("Photography & travel")}<div class="cards">${gallery || `<p>${t("No photographs yet.")}</p>`}</div>
${group("Life milestones", life.milestones)}`,
    { desc: life.about },
  );
  page(
    "Page not found",
    `<h1>404 · ${t("Page not found")}</h1>` + link("/", "Return home"),
    { path: "/404.html", desc: "This page could not be found." },
  );
}
output(
  "/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + p.url + "/sitemap.xml\n",
);
output(
  "/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((url) => "<url><loc>" + url + "</loc></url>").join("") +
    "</urlset>",
);
output("/.nojekyll", "");
if (!fs.existsSync("public/cv.pdf")) {
  const pdf = new PDF({ size: "A4", margin: 55 });
  pdf.pipe(fs.createWriteStream("dist/cv.pdf"));
  const line = (s, size = 11, bold = false) =>
    pdf
      .font(bold ? "Helvetica-Bold" : "Helvetica")
      .fontSize(size)
      .fillColor(bold ? "#142D4E" : "#334155")
      .text(s)
      .moveDown(0.4);
  line(p.name, 25, true);
  line(p.url);
  for (const [name, items] of [
    ["Education", [p.education]],
    ["Experience", p.experience],
    ["Projects", projects],
  ]) {
    pdf.moveDown();
    line(name, 16, true);
    for (const a of items) {
      line(a.position || a.title, 12, true);
      line(
        [a.organization, a.description, a.period, a.status]
          .filter(Boolean)
          .join(" · "),
      );
    }
  }
  pdf.moveDown();
  line("Research interests", 16, true);
  line(research.interests.join(", "));
  pdf.end();
}
