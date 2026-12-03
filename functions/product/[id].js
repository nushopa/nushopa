import { addMeta, canonicalUrl, defaultImage, withHtml } from "../_utils/seo.js";

const API = "https://farm2home-backend-lkg9.onrender.com/product";

const plainText = (value = "") => String(value)
  .replace(/<[^>]*>/g, " ")
  .replace(/&nbsp;/gi, " ")
  .replace(/&amp;/gi, "&")
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'")
  .replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">")
  .replace(/\s+/g, " ")
  .trim();

export async function onRequest({ request, params, next }) {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const page = await next();
  const id = params.id;

  try {
    const result = await fetch(`${API}/${encodeURIComponent(id)}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    });
    const html = await page.text();
    const pathname = `/product/${encodeURIComponent(id)}`;
    const canonical = canonicalUrl(pathname);

    if (result.status === 404) {
      return withHtml(page, addMeta(html, {
        title: "Product not found | Nushopa",
        canonical,
        noindex: true,
      }), 404);
    }
    if (!result.ok) return withHtml(page, html);

    const { product } = await result.json();
    if (!product?.product_name || product.is_disabled) {
      return withHtml(page, addMeta(html, {
        title: "Product unavailable | Nushopa",
        canonical,
        noindex: true,
      }), 404);
    }

    const title = `${product.product_name} | Nushopa`;
    const description = (plainText(product.product_des) || `Buy ${product.product_name} online from Nushopa.`).slice(0, 160);
    const image = product.product_image || defaultImage;
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.product_name,
      description,
      image: product.product_image ? [product.product_image] : [defaultImage],
      sku: product._id || id,
      brand: product.product_brand_name ? { "@type": "Brand", name: product.product_brand_name } : undefined,
      offers: {
        "@type": "Offer",
        url: canonical,
        priceCurrency: "NGN",
        price: product.product_price,
        availability: product.out_of_stock
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
      },
    };

    return withHtml(page, addMeta(html, {
      title,
      description,
      canonical,
      image,
      jsonLd,
    }));
  } catch {
    return page;
  }
}
