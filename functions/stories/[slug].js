import { addMeta, canonicalUrl, defaultImage, withHtml } from "../_utils/seo.js";

const API = "https://farm2home-backend-lkg9.onrender.com/stories";

export async function onRequest({ request, params, next }) {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const page = await next();
  const slug = params.slug;

  try {
    const result = await fetch(`${API}/${encodeURIComponent(slug)}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    });
    const html = await page.text();
    if (result.status === 404) {
      return withHtml(page, addMeta(html, {
        title: "Story not found | Nushopa",
        canonical: canonicalUrl(`/stories/${encodeURIComponent(slug)}`),
        noindex: true,
      }), 404);
    }
    if (!result.ok) return withHtml(page, html);

    const { story } = await result.json();
    if (!story?.title) return withHtml(page, html);
    const pathname = `/stories/${encodeURIComponent(story.slug || slug)}`;
    const canonical = canonicalUrl(pathname);
    const title = `${story.metaTitle || story.title} | Nushopa`;
    const description = (story.metaDescription || story.excerpt || "Stories from Nushopa.").replace(/\s+/g, " ").slice(0, 160);
    const images = (story.images?.length ? story.images : [story.coverImage])
      .filter((image) => image?.url)
      .map((image) => image.url);
    const image = images[0] || defaultImage;
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: story.title,
      description,
      image: images.length ? images : [defaultImage],
      datePublished: story.publishedAt,
      dateModified: story.updatedAt,
      author: { "@type": "Organization", name: story.authorName || "Nushopa Team" },
      publisher: { "@type": "Organization", name: "Nushopa", logo: { "@type": "ImageObject", url: defaultImage } },
      mainEntityOfPage: canonical,
    };

    return withHtml(page, addMeta(html, {
      title,
      description,
      canonical,
      image,
      type: "article",
      jsonLd,
    }));
  } catch {
    return page;
  }
}
