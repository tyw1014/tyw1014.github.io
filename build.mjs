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
const link = (url, title) =>
  `<a class="more" href="${url}">${title} ${icon("arrow-right")}</a>`;
const nav = ["Home", "Experience", "Projects", "Research", "Personal", "CV"];
const route = (n) => (n === "Home" ? "/" : "/" + n.toLowerCase() + "/");
const urls = [];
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
      ? p.name + " · Computer Science at NTU"
      : title + " · " + p.name;
  if (!missing) urls.push(p.url + path);
  output(
    path + (missing ? "" : "index.html"),
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${p.url + path}"><link rel="icon" href="/icon.svg">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${lang !== "en" || (path.startsWith("/personal/") && title !== "Personal") ? "article" : "website"}">
<meta property="og:url" content="${p.url + path}"><meta property="og:image" content="${p.url + image}">
<script src="/theme.js"></script><link rel="stylesheet" href="/style.css">${body.includes('class="katex') ? '<link rel="stylesheet" href="/math.css">' : ""}</head>
<body><a class="skip" href="#main">Skip to content</a>
<header><div class="wrap bar"><a class="brand" href="/"><img src="/icon.svg" alt="" width="39" height="34">${p.name}</a>
<nav id="nav" aria-label="Main">${nav.map((n) => `<a href="${route(n)}" ${section === n ? 'aria-current="page"' : ""}>${n}</a>`).join("")}</nav>
<button id="theme" aria-label="Dark mode">${icon("moon") + icon("sun")}</button>
<button id="menu" aria-label="Navigation menu" aria-expanded="false" aria-controls="nav">${icon("menu") + icon("x")}</button></div></header>
<main id="main" class="${title === "Home" ? "" : "wrap inner"}">${body}</main>
<footer class="wrap bar"><span>© ${p.name}</span>${social()}</footer></body></html>`,
  );
}
function social() {
  return Object.entries(p.links)
    .filter(([, url]) => url)
    .map(
      ([name, url]) => `<a href="${url}">${name} ${icon("arrow-up-right")}</a>`,
    )
    .join("");
}
const download = `<a class="button" download href="/cv.pdf">${icon("download")} Download CV</a>`;
const heading = (name, url, label = "View all") =>
  `<div class="bar heading"><h2>${name}</h2>${url ? link(url, label) : ""}</div>`;
const tags = (items) =>
  items?.length
    ? `<div class="tags">${items.map((t) => `<span>${t}</span>`).join("")}</div>`
    : "";
const list = (items) =>
  items?.length ? `<ul>${items.map((t) => `<li>${t}</li>`).join("")}</ul>` : "";
const related = (links) =>
  Object.entries(links || {})
    .map(([name, url]) => link(url, name))
    .join(" ");
function entry(e, brief = false) {
  return `<div class="entry"><div class="symbol">${icon(e.icon || "graduation-cap")}</div><div>
 <h3>${e.position}${brief && e.description === "Data Structures" ? " · Data Structures" : ""}</h3>${e.organization}
 ${brief ? "" : `<small>${[e.period, e.location].filter(Boolean).join(" · ")}</small>${e.description ? "<p>" + e.description + "</p>" : ""}${list(e.responsibilities)}${list(e.achievements)}${tags(e.stack)}${related(e.links)}`}</div></div>`;
}
const cards = (items, tag = "h3") =>
  `<div class="cards">${items.map((a) => `<a href="/projects/${a.slug}/"><img loading="lazy" src="${a.image}" alt="${esc(a.alt)}"><small>${a.status || "Status pending"} ${a.period || ""}</small><${tag}>${a.title} ${icon("arrow-up-right")}</${tag}><p>${a.description}</p>${tags(a.stack)}</a>`).join("")}</div>`;
const rows = (items) =>
  items
    .map(
      (a) =>
        `<div class="row"><span>${a.date || a.label || ""}</span><div>${a.url ? `<a href="${a.url}">${a.title} ${icon("arrow-up-right")}</a>` : a.title}${a.description ? "<p>" + a.description + "</p>" : ""}</div></div>`,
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
  skills.map(([k, v]) => `<h3>${k}</h3>${tags(v)}`).join("");
page(
  "Home",
  `${p.underConstruction ? '<aside class="notice"><div class="wrap"><strong>Under Construction</strong> I’m still building this website. Some sections are incomplete and may change.</div></aside>' : ""}
<div class="hero"><div class="wrap intro"><div>
<h1>Hi, I’m <em>${p.name}</em>.</h1><p>${p.intro.replace("National Taiwan University", "<strong>National Taiwan University</strong>")}</p>
<div class="actions">${download}${social()}</div></div>
<img class="portrait" src="${p.photo}" alt="${esc(p.alt)}"></div></div>
<div class="wrap"><div class="columns"><section>${heading("Selected Experience", "/experience/")}${p.experience
    .slice(0, 2)
    .map((e) => entry(e, true))
    .join("")}</section>
<section>${heading("Recent Updates")}${rows(p.updates.slice(0, 3))}</section></div>
<section class="featured">${heading("Featured Projects", "/projects/")}${cards(projects.filter((a) => a.featured !== false).slice(0, 3))}</section>
<section class="beyond"><h2>Beyond computer science</h2><p>${life.about}</p>${link("/personal/", "Explore Personal")}</section></div>`,
);
page("Experience", "<h1>Experience</h1>" + resume, {
  desc: "Education, teaching and research experience at NTU and Academia Sinica.",
});
page(
  "CV",
  "<h1>Curriculum vitae</h1>" +
    download +
    resume +
    heading("Projects") +
    rows(projects.map((a) => ({ ...a, url: "/projects/" + a.slug + "/" }))),
  { desc: p.name + " — education, experience and selected projects." },
);
page("Projects", "<h1>Projects</h1>" + cards(projects, "h2"), {
  desc: projects.map((a) => a.title).join(", "),
});
const group = (title, items) =>
  items.length ? heading(title) + rows(items) : "";
page(
  "Research",
  "<h1>Research</h1>" +
    heading("Research interests") +
    tags(research.interests) +
    heading("Research experience") +
    p.experience
      .filter((e) => e.research ?? e.position.includes("Research"))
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
  const file = "content/projects/" + a.slug + ".md";
  page(
    a.title,
    `<article>${link("/projects/", "All projects")}<h1>${a.title}</h1><small>${a.status || "Status pending"} ${a.period || ""}</small><p>${a.description}</p>${tags(a.stack)}${related(a.links)}<img src="${a.image}" alt="${esc(a.alt)}">${list(a.highlights)}${fs.existsSync(file) ? markdown(read(file)) : ""}</article>`,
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
  const info = `<small>${a.date} · ${a.category} · ${minutes} min read</small>`;
  const cover = a.cover
    ? `<img loading="lazy" src="${a.cover}" alt="${esc(a.alt)}">`
    : "";
  posts.push({
    ...a,
    html: `<a lang="${a.lang}" class="post" href="${path}">${cover}<div>${info}<h3>${a.title}</h3>${a.excerpt}</div></a>`,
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
  `<div class="journal"><small>Personal / About me beyond CS</small><h1>Life beyond CS</h1><p>${life.about}</p></div>
${heading("Journal & reflections")}${
    posts
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((a) => a.html)
      .join("") || "<p>No journal entries yet.</p>"
  }
<div class="columns"><section>${heading("Sports")}${life.sports}${rows(life.records)}</section><section>${heading("Music")}${life.music}</section></div>
${heading("Photography & travel")}<div class="cards">${gallery || "<p>No photographs yet.</p>"}</div>
${group("Life milestones", life.milestones)}`,
  { desc: life.about },
);
page(
  "Page not found",
  "<h1>404 · Page not found</h1>" + link("/", "Return home"),
  { path: "/404.html", desc: "This page could not be found." },
);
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
