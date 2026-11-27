import { SITE_URL } from "@/lib/site";

// Markdown 404 body for agents. proxy.ts rewrites unknown paths here when the
// client prefers text/markdown; browsers still get the normal HTML 404.
export const dynamic = "force-static";

const body = `# 404: Page not found

The page you requested does not exist on ${SITE_URL}.

- Homepage (Markdown): [${SITE_URL}/](${SITE_URL}/)
- Site summary for agents: [llms.txt](${SITE_URL}/llms.txt)
- Sitemap: [sitemap.xml](${SITE_URL}/sitemap.xml)
`;

export function GET() {
  return new Response(body, {
    status: 404,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "Cache-Control": "no-store",
    },
  });
}
