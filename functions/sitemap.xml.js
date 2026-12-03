const BACKEND_SITEMAP_URL =
  "https://farm2home-backend-lkg9.onrender.com/sitemap.xml";

const xmlHeaders = {
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control": "public, max-age=3600, s-maxage=3600",
  "X-Content-Type-Options": "nosniff",
};

export async function onRequest({ request }) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET, HEAD", "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  try {
    const upstream = await fetch(BACKEND_SITEMAP_URL, {
      method: request.method,
      headers: { Accept: "application/xml, text/xml;q=0.9" },
    });

    const upstreamType = upstream.headers.get("content-type") || "";
    if (!upstream.ok || !/xml/i.test(upstreamType)) {
      return new Response("Sitemap source is temporarily unavailable", {
        status: 502,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
      });
    }

    return new Response(request.method === "HEAD" ? null : upstream.body, {
      status: 200,
      headers: xmlHeaders,
    });
  } catch {
    return new Response("Sitemap source is temporarily unavailable", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
}
