import { NextResponse, type NextRequest } from "next/server";

// Markdown for Agents. When a client prefers text/markdown over text/html:
//   - known pages are rewritten to their markdown route
//   - any other path gets a markdown 404 (app/not-found.md)
// Browsers (Accept: text/html, ...) are untouched.
// Add an entry here whenever a new page gets a markdown version.
const MARKDOWN_ROUTES: Record<string, string> = {
  "/": "/index.md",
};

export function prefersMarkdown(accept: string | null): boolean {
  const a = (accept ?? "").toLowerCase();
  const md = a.indexOf("text/markdown");
  const html = a.indexOf("text/html");
  return md !== -1 && (html === -1 || md < html);
}

export function proxy(request: NextRequest) {
  if (!prefersMarkdown(request.headers.get("accept"))) {
    return NextResponse.next();
  }
  const target = MARKDOWN_ROUTES[request.nextUrl.pathname] ?? "/not-found.md";
  return NextResponse.rewrite(new URL(target, request.url));
}

export const config = {
  // Every path except Next internals and files with an extension
  // (robots.txt, sitemap.xml, llms.txt, index.md, images, ...).
  matcher: ["/", "/((?!_next/)(?!.*\\.).*)"],
};
