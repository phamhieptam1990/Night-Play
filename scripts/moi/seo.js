/* JSON-LD, mô tả trang riêng và mục sitemap của /moi/. */
"use strict";
const { T, ORIGIN, pageUrl, urlOf } = require("./data.js");
const org = { "@type": "Organization", "@id": ORIGIN + "/#org", name: "Night Play", url: ORIGIN + "/", logo: ORIGIN + "/lp/img/logo.svg", email: "support@nightplay.vn" };
const site = (l) => ({ "@type": "WebSite", "@id": ORIGIN + "/#site", url: ORIGIN + "/", name: "Night Play", inLanguage: l, publisher: { "@id": ORIGIN + "/#org" } });
const crumbs = (l, last) => ({ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: T[l].crumbHome, item: ORIGIN + T[l].home }, { "@type": "ListItem", position: 2,
  name: T[l].crumbNew, item: ORIGIN + T[l].base }].concat(last ? [{ "@type": "ListItem", position: 3, name: last.name, item: last.url }] : []) });
const trim = (s, n) => {
  if (s.length <= n) return s;
  const c = s.slice(0, n - 1), i = Math.max(c.lastIndexOf(" "), c.lastIndexOf(",")); return c.slice(0, i > n * .6 ? i : n - 1).replace(/[\s,.;:]+$/, "") + "…"; };
const descOf = (x, l) => { const sent = x.body[l].split(/(?<=[.!?])\s+/); let d = x.tagline[l]; for (const s of sent) { if ((d + " " + s).length > 160) break; d += " " + s;
  } return d.length < 100 ? trim(d + " " + sent.join(" "), 160) : d; };

function listLd(L, l) {
  const t = T[l], canon = ORIGIN + t.base;
  return { "@context": "https://schema.org", "@graph": [org, site(l), {
    "@type": "CollectionPage", "@id": canon + "#page", url: canon,
    name: t.title, description: t.desc, inLanguage: l, isPartOf: { "@id": ORIGIN + "/#site" }, primaryImageOfPage: ORIGIN + "/moi/img/og-moi.png",
    mainEntity: { "@type": "ItemList", itemListElement: L.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: urlOf(x, l), name: x.name[l] })) } }, crumbs(l)] };
}
function detailLd(x, l) {
  const canon = pageUrl(x, l), portal = x.group === "pop" ? "popplay" : "cozyplay", free = { "@type": "Offer", price: "0", priceCurrency: "VND" };
  const about = x.type === "app" ? { "@type": "WebApplication", name: x.name[l], url: ORIGIN + x.cta.href, applicationCategory: "EducationalApplication", operatingSystem: "Any (web browser)",
    inLanguage: l, offers: free }
    : { "@type": "VideoGame", name: x.name[l], url: ORIGIN + "/" + portal + "/#" + x.gameId, genre: ["Puzzle", "Casual"], applicationCategory: "Game", operatingSystem: "Any (web browser)",
      playMode: "SinglePlayer", inLanguage: l, offers: free };
  return { "@context": "https://schema.org", "@graph": [org, site(l), {
    "@type": "NewsArticle", "@id": canon + "#article", mainEntityOfPage: canon, url: canon, headline: x.name[l], description: descOf(x, l), inLanguage: l, datePublished: x.date, dateModified: x.date,
    image: [ORIGIN + x.og], author: { "@id": ORIGIN + "/#org" }, publisher: { "@id": ORIGIN + "/#org" }, about }, crumbs(l, { name: x.name[l], url: canon })] };
}
function sitemap(L) {
  const alt = (v, e) => `    <xhtml:link rel="alternate" hreflang="vi" href="${v}"/>\n`
    + `    <xhtml:link rel="alternate" hreflang="en" href="${e}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${v}"/>\n`;
  const ent = (u, v, e, d, p) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${d}</lastmod>\n${alt(v, e)}    <priority>${p}</priority>\n  </url>\n`;
  const v = ORIGIN + T.vi.base, e = ORIGIN + T.en.base, d = L[0].date;
  let s = ent(v, v, e, d, "0.8") + ent(e, v, e, d, "0.7");
  for (const x of L.filter((y) => y.page)) s += ent(pageUrl(x, "vi"), pageUrl(x, "vi"), pageUrl(x, "en"), x.date, "0.6") + ent(pageUrl(x, "en"), pageUrl(x, "vi"), pageUrl(x, "en"), x.date, "0.5");
  return s;
}
module.exports = { listLd, detailLd, descOf, sitemap };
