import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import OnboardLayout from "../../layouts/onboardLayout";
import { FooterWithSitemap } from "../../components/common/footer/footer";
import Seo from "../../components/seo/Seo";
import { API_BASE_URL } from "../../lib/apiBase";

// Cloudinary: serve a small, modern-format image
export const optimize = (url, w = 800) =>
  url?.replace("/upload/", `/upload/f_auto,q_auto,w_${w}/`);

export default function Stories() {
  const [params, setParams] = useSearchParams();
  const page = parseInt(params.get("page"), 10) || 1;
  const [data, setData] = useState({ stories: [], pages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    axios
      .get(`${API_BASE_URL}stories`, { params: { page } })
      .then((res) => setData(res.data))
      .catch(() => setData({ stories: [], pages: 1 }))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <>
      <OnboardLayout>
        <Seo
          title="Stories – Nigerian Food, Recipes & Farm Fresh Tips"
          path={page > 1 ? `/stories?page=${page}` : "/stories"}
          description="Recipes, cooking guides and farm-fresh stories from Nushopa. Learn how to cook your favourite Nigerian dishes with fresh ingredients."
        />

        <main className="mx-auto max-w-6xl px-4 py-10">
          <h1 className="text-3xl font-bold text-mainGreen md:text-4xl">Nushopa Stories</h1>
          <p className="mt-2 max-w-2xl text-description">
            Recipes, food guides and stories from the farm to your kitchen.
          </p>

          {loading ? (
            <p className="mt-10">Loading…</p>
          ) : data.stories.length === 0 ? (
            <p className="mt-10">No stories yet. Check back soon!</p>
          ) : (
            <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {data.stories.map((s) => (
                <li key={s._id} className="overflow-hidden rounded-lg border">
                  <Link to={`/stories/${s.slug}`}>
                    {s.coverImage?.url && (
                      <img
                        src={optimize(s.coverImage.url, 600)}
                        alt={s.coverImage.alt || s.title}
                        width="600"
                        height="400"
                        loading="lazy"
                        className="aspect-[3/2] w-full object-cover"
                      />
                    )}
                    <div className="p-4">
                      <h2 className="text-lg font-semibold">{s.title}</h2>
                      <p className="mt-2 text-sm text-description">{s.excerpt}</p>
                      <p className="mt-3 text-xs text-description">
                        {new Date(s.publishedAt).toLocaleDateString("en-NG", { dateStyle: "medium" })}
                        {" · "}{s.readingTime} min read
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {data.pages > 1 && (
            <nav className="mt-10 flex justify-center gap-4">
              <button disabled={page <= 1} onClick={() => setParams({ page: page - 1 })}>← Newer</button>
              <span>Page {page} of {data.pages}</span>
              <button disabled={page >= data.pages} onClick={() => setParams({ page: page + 1 })}>Older →</button>
            </nav>
          )}
        </main>
      </OnboardLayout>
      <FooterWithSitemap />
    </>
  );
}