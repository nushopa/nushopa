import { addMeta, canonicalUrl, defaultImage, withHtml } from "./_utils/seo.js";

const pages = {
  "/": {
    title: "Nushopa – Fresh Farm Produce Delivered",
    description:
      "Order fresh, locally sourced fruits, vegetables, roots, grains and more from Nigerian farms, delivered to your doorstep.",
  },
  "/about-us": {
    title: "About Nushopa",
    description:
      "Learn how Nushopa connects Nigerian homes with fresh farm produce and local markets.",
  },
  "/help": {
    title: "Help and Frequently Asked Questions",
    description:
      "Find answers about ordering, delivery, payment and shopping on Nushopa.",
  },
  "/merchant": {
    title: "Become a Nushopa Market Representative",
    description:
      "Learn about working with Nushopa as a market representative or delivery partner.",
  },
  "/contact": {
    title: "Contact Nushopa",
    description:
      "Contact the Nushopa team for help with orders, delivery, partnerships or account questions.",
  },
  "/terms-and-conditions": {
    title: "Terms and Conditions",
    description: "Read the terms and conditions for using Nushopa.",
  },
  "/privacy-policy": {
    title: "Privacy Policy",
    description:
      "Read how Nushopa handles personal information and protects customer privacy.",
  },
};

export async function onRequest({ request, next }) {
  const response = await next();
  if (
    (request.method !== "GET" && request.method !== "HEAD") ||
    response.status >= 400
  )
    return response;

  const url = new URL(request.url);
  let page = pages[url.pathname];
  let canonicalPath = url.pathname;
  if (url.pathname === "/stories") {
    page = {
      title: "Nushopa Stories – Nigerian Food, Recipes and Farm Fresh Tips",
      description:
        "Recipes, cooking guides and farm-fresh stories from Nushopa. Learn how to cook your favourite Nigerian dishes with fresh ingredients.",
    };
    const pageNumber = Number.parseInt(url.searchParams.get("page") || "1", 10);
    canonicalPath = pageNumber > 1 ? `/stories?page=${pageNumber}` : "/stories";
  }
  if (!page) return response;

  const html = await response.text();
  return withHtml(
    response,
    addMeta(html, {
      ...page,
      canonical: canonicalUrl(canonicalPath),
      image: defaultImage,
    }),
  );
}
