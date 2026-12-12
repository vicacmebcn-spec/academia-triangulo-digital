import { readFile } from "node:fs/promises";

const origin = "https://academia.seguesdigital.com";
const sitemapUrl = process.env.INDEXNOW_SITEMAP_URL || `${origin}/sitemap.xml`;
const key = (await readFile(new URL("../indexnow-key.txt", import.meta.url), "utf8")).trim();

if (!/^[a-f0-9-]{8,128}$/i.test(key)) {
  throw new Error("La clave de IndexNow no tiene un formato válido.");
}

const sitemapResponse = await fetch(sitemapUrl);
if (!sitemapResponse.ok) {
  throw new Error(`No se pudo leer el sitemap publicado: HTTP ${sitemapResponse.status}`);
}

const sitemap = await sitemapResponse.text();
const urls = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => match[1].trim());
if (urls.length === 0) {
  throw new Error("El sitemap publicado no contiene URL.");
}

for (const value of urls) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.hostname !== "academia.seguesdigital.com") {
    throw new Error(`El sitemap contiene una URL fuera del dominio esperado: ${value}`);
  }
}

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: "academia.seguesdigital.com",
    key,
    keyLocation: `${origin}/indexnow-key.txt`,
    urlList: urls,
  }),
});

if (response.status !== 200 && response.status !== 202) {
  const detail = await response.text().catch(() => "");
  throw new Error(`IndexNow rechazó el envío: HTTP ${response.status} ${detail}`);
}

console.log(`IndexNow aceptó ${urls.length} URL de ${origin} (HTTP ${response.status}).`);
