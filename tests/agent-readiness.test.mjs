// Integration tests for crawler/agent-facing behaviour.
// Requires a production build: `pnpm test` runs `next build` first.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const PORT = 3400 + Math.floor(Math.random() * 500);
const BASE = `http://localhost:${PORT}`;
const SITE = "https://www.sumitscript.com";
let server;

before(async () => {
  server = spawn(
    process.execPath,
    [require.resolve("next/dist/bin/next"), "start", "-p", String(PORT)],
    { stdio: "ignore" },
  );
  for (let i = 0; i < 60; i++) {
    try {
      await fetch(BASE + "/robots.txt");
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error("next start did not come up");
});

after(() => server?.kill());

const get = (path, accept) =>
  fetch(BASE + path, { headers: accept ? { accept } : {}, redirect: "manual" });

const BROWSER_ACCEPT =
  "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8";

function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// ---------- robots.txt / sitemap ----------

test("robots.txt is plain text with AI bot rules, content signals and sitemap", async () => {
  const res = await get("/robots.txt");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /^text\/plain/);
  const body = await res.text();
  for (const bot of ["GPTBot", "ClaudeBot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"]) {
    assert.match(body, new RegExp(`^User-agent: ${bot}$`, "m"));
  }
  assert.match(body, /^User-agent: \*$/m);
  assert.match(body, /^Content-Signal: search=yes, ai-input=yes, ai-train=no$/m);
  assert.match(body, new RegExp(`^Sitemap: ${SITE}/sitemap.xml$`, "m"));
});

test("sitemap.xml is valid and lists the canonical homepage with lastmod", async () => {
  const res = await get("/sitemap.xml");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /xml/);
  const body = await res.text();
  assert.match(body, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(body, new RegExp(`<loc>${SITE}/</loc>`));
  assert.match(body, /<lastmod>\d{4}-\d{2}-\d{2}T/);
});

// ---------- homepage HTML ----------

test("homepage serves HTML to browsers with Link headers", async () => {
  const res = await get("/", BROWSER_ACCEPT);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /^text\/html/);
  const link = res.headers.get("link");
  assert.match(link, /<\/index\.md>; rel="alternate"; type="text\/markdown"/);
  assert.match(link, /<\/sitemap\.xml>; rel="sitemap"/);
  assert.match(link, /rel="me"/);
});

test("homepage raw HTML has a real H1 and >= 500 chars of content without JS", async () => {
  const html = await (await get("/", BROWSER_ACCEPT)).text();
  assert.match(html, /<h1[^>]*>\s*<span class="sr-only">Hi there, Sumit Soni this side<\/span>/);
  assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, "exactly one h1");
  const text = visibleText(html);
  assert.ok(text.length >= 500, `only ${text.length} chars of text`);
});

test("homepage has canonical, lang, og:type, og:image and twitter card", async () => {
  const html = await (await get("/", BROWSER_ACCEPT)).text();
  assert.match(html, /<html lang="en"/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${SITE}/?"`));
  assert.match(html, /<meta property="og:type" content="profile"/);
  assert.match(html, new RegExp(`<meta property="og:image" content="${SITE}/opengraph-image`));
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
  assert.match(html, /<meta name="keywords" content="[^"]*Generative AI/);
});

test("homepage includes valid Person JSON-LD", async () => {
  const html = await (await get("/", BROWSER_ACCEPT)).text();
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, "JSON-LD script present");
  const data = JSON.parse(m[1]);
  assert.equal(data["@context"], "https://schema.org");
  assert.equal(data["@type"], "Person");
  assert.equal(data.name, "Sumit Soni");
  assert.equal(data.url, `${SITE}/`);
  assert.ok(data.description.length > 20);
  assert.deepEqual(data.sameAs, [
    "https://github.com/sumitscript",
    "https://www.linkedin.com/in/sumitscript",
  ]);
  assert.ok(data.knowsAbout.length > 5);
  assert.equal(data.address["@type"], "PostalAddress");
  assert.equal(data.contactPoint["@type"], "ContactPoint");
  assert.equal(data.contactPoint.email, "sumitscript@gmail.com");
});

test("og:image renders a 1200x630 PNG", async () => {
  const res = await get("/opengraph-image");
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "image/png");
  const buf = Buffer.from(await res.arrayBuffer());
  assert.equal(buf.readUInt32BE(16), 1200);
  assert.equal(buf.readUInt32BE(20), 630);
});

// ---------- markdown negotiation ----------

for (const accept of ["text/markdown", "text/markdown, text/html;q=0.9"]) {
  test(`homepage returns markdown with Vary: Accept for "${accept}"`, async () => {
    const res = await get("/", accept);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /^text\/markdown/);
    assert.match(res.headers.get("vary"), /\bAccept\b/);
    assert.match(res.headers.get("x-markdown-tokens"), /^\d+$/);
    const body = await res.text();
    assert.match(body, /^---\ntitle: Sumit Soni\n/);
    assert.match(body, /^# Sumit Soni$/m);
    assert.match(body, /^## Projects$/m);
  });
}

test("/index.md is directly addressable", async () => {
  const res = await get("/index.md");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /^text\/markdown/);
});

// ---------- 404s ----------

test("unknown path returns markdown 404 for agents", async () => {
  const res = await get("/__agent-404-probe", "text/markdown");
  assert.equal(res.status, 404);
  assert.match(res.headers.get("content-type"), /^text\/markdown/);
  const body = await res.text();
  assert.ok(body.length >= 20);
  assert.match(body, /\/llms\.txt\)/);
  assert.match(body, /\/sitemap\.xml\)/);
});

test("unknown path still returns HTML 404 for browsers", async () => {
  const res = await get("/__agent-404-probe", BROWSER_ACCEPT);
  assert.equal(res.status, 404);
  assert.match(res.headers.get("content-type"), /^text\/html/);
});

test("static files are not hijacked by markdown negotiation", async () => {
  const res = await get("/robots.txt", "text/markdown");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /^text\/plain/);
});

// ---------- llms.txt ----------

test("llms.txt follows llmstxt.org structure and has when-to-use guidance", async () => {
  const res = await get("/llms.txt");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /^text\/plain/);
  const body = await res.text();
  assert.match(body, /^# Sumit Soni\n\n> \S/);
  assert.match(body, /^## When to use$/m);
  assert.match(body, /^## Profile$/m);
  assert.match(body, /^- \[GitHub\]\(https:\/\/github\.com\/sumitscript\)/m);
});
