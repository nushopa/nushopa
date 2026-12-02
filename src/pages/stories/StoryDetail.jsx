import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { toast } from "react-toastify";
import OnboardLayout from "../../layouts/onboardLayout";
import { FooterWithSitemap } from "../../components/common/footer/footer";
import Seo from "../../components/seo/Seo";
import { API_BASE_URL } from "../../lib/apiBase";
import useAuth from "../../lib/hooks/useAuth";
import useStoreStatus from "../../lib/hooks/useStoreStatus";
import { useGetIngredientListQuery } from "../../services/api";
import { useAddIngredientListToCartMutation } from "../../services/cart";
import { optimize } from "./Stories";

const SITE = (import.meta.env.VITE_SITE_URL || "https://nushopa.com").replace(/\/+$/, "");
const naira = (value) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(value || 0);

function StorySharing({ title, url }) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      window.alert("Story link copied.");
    } catch {
      window.prompt("Copy this story link:", url);
    }
  };
  const share = async () => {
    if (!navigator.share) return copy();
    try { await navigator.share({ title, url }); } catch (error) {
      if (error?.name !== "AbortError") copy();
    }
  };

  return (
    <nav aria-label="Share this story" className="mt-8 flex flex-wrap items-center gap-3 border-y py-4 text-sm">
      <span className="font-semibold">Share this story</span>
      <button type="button" onClick={share} className="rounded-full border px-3 py-2 hover:bg-gray-50">Share…</button>
      <a className="rounded-full border px-3 py-2 hover:bg-gray-50" target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}>Facebook</a>
      <a className="rounded-full border px-3 py-2 hover:bg-gray-50" target="_blank" rel="noreferrer" href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}>X</a>
      <a className="rounded-full border px-3 py-2 hover:bg-gray-50" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}>WhatsApp</a>
      <button type="button" onClick={copy} className="rounded-full border px-3 py-2 hover:bg-gray-50">Copy link</button>
    </nav>
  );
}

export default function StoryDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { isOpen: storeOpen, message: closedMessage } = useStoreStatus();
  const [addIngredientList, { isLoading: addingList }] = useAddIngredientListToCartMutation();
  const [story, setStory] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | missing
  const shopAttempted = useRef(false);
  const shopListId = story?.ingredientListId?._id || story?.ingredientListId;
  const { data: ingredientData, isLoading: ingredientsLoading } = useGetIngredientListQuery(shopListId, { skip: !shopListId });
  const ingredientList = ingredientData?.list;
  const shopAfterLogin = searchParams.get("shopList") === "1";

  const shopList = useCallback(async () => {
    if (!shopListId) return;
    if (!isAuthenticated) {
      navigate("/sign-in", { state: { from: `${location.pathname}?shopList=1` } });
      return;
    }
    if (!storeOpen) {
      toast.info(closedMessage || "The market is closed right now.");
      return;
    }
    try {
      const result = await addIngredientList(String(shopListId)).unwrap();
      toast.success(result?.message || "Ingredients added to your cart.");
      (result?.skipped || []).forEach((item) => toast.info(`${item.name} wasn't added: ${item.reason}.`));
      navigate("/cart");
    } catch (error) {
      if (error?.status === 401) {
        navigate("/sign-in", { state: { from: `${location.pathname}?shopList=1` } });
        return;
      }
      toast.error(error?.data?.message || "Could not add these ingredients to your cart.");
    }
  }, [addIngredientList, closedMessage, isAuthenticated, location.pathname, navigate, shopListId, storeOpen]);

  useEffect(() => { shopAttempted.current = false; }, [slug]);

  useEffect(() => {
    if (!shopAfterLogin || !isAuthenticated || !shopListId || shopAttempted.current) return;
    shopAttempted.current = true;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("shopList");
    setSearchParams(nextParams, { replace: true });
    void shopList();
  }, [isAuthenticated, searchParams, setSearchParams, shopAfterLogin, shopList, shopListId]);

  useEffect(() => {
    setState("loading");
    axios
      .get(`${API_BASE_URL}stories/${slug}`)
      .then((res) => { setStory(res.data.story); setState("ready"); })
      .catch(() => setState("missing"));
  }, [slug]);

  if (state === "loading") return <OnboardLayout><p className="p-10">Loading…</p></OnboardLayout>;

  if (state === "missing") {
    return (
      <>
        <OnboardLayout>
          <Seo title="Story not found" noindex />
          <div className="p-10 text-center">
            <h1 className="text-2xl font-bold">Story not found</h1>
            <Link to="/stories" className="text-mainGreen underline">Back to all stories</Link>
          </div>
        </OnboardLayout>
        <FooterWithSitemap />
      </>
    );
  }

  const image = story.coverImage?.url;
  const images = story.images?.length ? story.images : (story.coverImage?.url ? [story.coverImage] : []);
  return (
    <>
      <OnboardLayout>
        <Seo
          title={story.metaTitle || story.title}
          description={(story.metaDescription || story.excerpt).slice(0, 160)}
          path={`/stories/${story.slug}`}
          image={image}
          imageAlt={story.coverImage?.alt || story.title}
          type="article"
          jsonLd={{
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: story.title,
            description: story.excerpt,
            image: images.map((storyImage) => storyImage.url),
            articleSection: story.tags?.[0],
            keywords: story.tags?.join(", "),
            datePublished: story.publishedAt,
            dateModified: story.updatedAt,
            author: { "@type": "Organization", name: story.authorName },
            publisher: { "@type": "Organization", name: "Nushopa", logo: { "@type": "ImageObject", url: `${SITE}/logo.png` } },
            mainEntityOfPage: `${SITE}/stories/${story.slug}`,
          }}
        />

        <article className="mx-auto max-w-3xl px-4 py-10">
          <nav className="mb-4 text-sm text-description">
            <Link to="/">Home</Link> / <Link to="/stories">Stories</Link>
          </nav>

          <h1 className="text-3xl font-bold md:text-4xl">{story.title}</h1>
          <p className="mt-2 text-sm text-description">
            By {story.authorName} ·{" "}
            <time dateTime={story.publishedAt}>
              {new Date(story.publishedAt).toLocaleDateString("en-NG", { dateStyle: "long" })}
            </time>{" "}
            · {story.readingTime} min read
          </p>

          {image && (
            <img
              src={optimize(image, 1200)}
              alt={story.coverImage.alt || story.title}
              width="1200" height="800"
              className="my-6 w-full rounded-lg object-cover"
            />
          )}

          {images.length > 1 && (
            <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.slice(1).map((storyImage) => (
                <img key={storyImage.publicId || storyImage.url} src={optimize(storyImage.url, 800)} alt={storyImage.alt || story.title} width="800" height="600" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />
              ))}
            </div>
          )}

          {/* Write "##" for sections in Markdown — the page title is already the H1 */}
          <div className="prose prose-lg max-w-none prose-headings:text-mainGreen prose-a:text-mainGreen">
            <ReactMarkdown>{story.content}</ReactMarkdown>
          </div>

          {story.ingredientListId && (
            <section aria-labelledby="story-shop-list" className="mt-10 overflow-hidden rounded-xl border border-green-200 bg-green-50">
              <div className="p-5 sm:p-6">
                <h2 id="story-shop-list" className="text-xl font-semibold text-mainGreen">Shop the ingredients</h2>
                <p className="mt-1 text-sm text-gray-600">Add this story&apos;s ingredient list to your Nushopa cart. You can review quantities before checkout.</p>
                {ingredientsLoading ? <p className="mt-4 text-sm text-gray-500">Loading ingredient list…</p> : ingredientList ? (
                  <>
                    <ul className="mt-4 divide-y divide-green-100 rounded-lg bg-white px-4">
                      {ingredientList.items.map((item) => (
                        <li key={String(item.product_id?._id || item.product_id)} className="flex items-center justify-between gap-4 py-3 text-sm">
                          <span className="font-medium text-gray-800">{item.product?.product_name || "Product unavailable"}<span className="ml-2 font-normal text-gray-500">× {item.quantity}</span></span>
                          <span className="shrink-0 text-gray-600">{item.product ? naira(item.line_total) : "Unavailable"}</span>
                        </li>
                      ))}
                    </ul>
                    {!storeOpen && <p role="status" className="mt-3 text-sm text-red-700">{closedMessage || "The market is closed right now."}</p>}
                    <button type="button" onClick={() => void shopList()} disabled={addingList || !storeOpen || ingredientList.items.length === 0} className="mt-4 min-h-12 w-full rounded-lg bg-mainGreen px-5 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
                      {addingList ? "Adding ingredients…" : "Shop list now"}
                    </button>
                    {!isAuthenticated && <p className="mt-2 text-xs text-gray-500">Sign in first, then we&apos;ll add this list to your cart.</p>}
                  </>
                ) : <p className="mt-4 text-sm text-gray-500">This ingredient list is no longer available.</p>}
              </div>
            </section>
          )}

          <StorySharing title={story.title} url={`${SITE}/stories/${story.slug}`} />

          <div className="mt-10 rounded-lg bg-greenWhite p-6">
            <p className="font-semibold">Ready to cook this?</p>
            <Link to="/" className="text-mainGreen underline">Shop fresh ingredients on Nushopa →</Link>
          </div>
        </article>
      </OnboardLayout>
      <FooterWithSitemap />
    </>
  );
}
