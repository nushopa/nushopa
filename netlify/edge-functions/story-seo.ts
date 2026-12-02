const API = "https://farm2home-backend-lkg9.onrender.com/stories";

const escapeAttribute = (value: string) =>
  String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function setMeta(html: string, attribute: "name" | "property", key: string, value: string) {
  const tag = `<meta ${attribute}="${key}" content="${escapeAttribute(value)}">`;
  const pattern = new RegExp(`<meta\\s+[^>]*${attribute}=["']${key}["'][^>]*>`, "i");
  return pattern.test(html)
    ? html.replace(pattern, tag)
    : html.replace(/<\/head>/i, `  ${tag}\n</head>`);
}

export default async (request: Request, context: { next: () => Promise<Response> }) => {
  const response = await context.next();
  const slug = new URL(request.url).pathname.split("/").filter(Boolean).at(-1);
  if (!slug || slug === "stories") return response;

  try {
    const apiResponse = await fetch(`${API}/${encodeURIComponent(slug)}`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    if (!apiResponse.ok) return response;
    const { story } = await apiResponse.json();
    if (!story?.title) return response;

    const site = new URL(request.url).origin;
    const url = `${site}/stories/${encodeURIComponent(slug)}`;
    const title = `${story.metaTitle || story.title} | Nushopa`;
    const description = (story.metaDescription || story.excerpt || "Stories from Nushopa.").slice(0, 160);
    const images = (story.images?.length ? story.images : [story.coverImage])
      .filter((image: { url?: string } | null) => image?.url)
      .map((image: { url: string }) => image.url);
    if (!images.length) images.push(`${site}/logo.png`);
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: story.title,
      description,
      image: images,
      datePublished: story.publishedAt,
      dateModified: story.updatedAt,
      author: { "@type": "Organization", name: story.authorName || "Nushopa Team" },
      publisher: {
        "@type": "Organization",
        name: "Nushopa",
        logo: { "@type": "ImageObject", url: `${site}/logo.png` },
      },
      mainEntityOfPage: url,
    };

    let html = await response.text();
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttribute(title)}</title>`);
    html = html.replace(/<link\s+[^>]*rel=["']canonical["'][^>]*>/i, "");
    html = html.replace(/<\/head>/i, `  <link rel="canonical" href="${escapeAttribute(url)}">\n  <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>\n</head>`);
    html = setMeta(html, "name", "description", description);
    html = setMeta(html, "property", "og:type", "article");
    html = setMeta(html, "property", "og:title", title);
    html = setMeta(html, "property", "og:description", description);
    html = setMeta(html, "property", "og:url", url);
    if (images[0]) html = setMeta(html, "property", "og:image", images[0]);
    html = setMeta(html, "name", "twitter:card", "summary_large_image");
    html = setMeta(html, "name", "twitter:title", title);
    html = setMeta(html, "name", "twitter:description", description);
    if (images[0]) html = setMeta(html, "name", "twitter:image", images[0]);

    const headers = new Headers(response.headers);
    headers.delete("content-length");
    headers.delete("etag");
    return new Response(html, {
      status: response.status,
      headers,
    });
  } catch {
    return response;
  }
};
