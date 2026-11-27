import { SITE_URL, homepageMarkdown } from "@/lib/site";

// Markdown version of the homepage, served for `Accept: text/markdown`
// (see proxy.ts) and directly at /index.md. Content comes from lib/site.ts.
export const dynamic = "force-static";

export function GET() {
  const markdown = homepageMarkdown();
  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Location": "/index.md",
      Vary: "Accept",
      Link: `<${SITE_URL}/>; rel="canonical"`,
      // Rough token estimate (~4 chars per token).
      "x-markdown-tokens": String(Math.ceil(markdown.length / 4)),
    },
  });
}
