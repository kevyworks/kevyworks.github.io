
import { useEffect, useState } from "react";

const FEED_URL = "https://feed.laravel-news.com/";
const PROXY_URL = "https://proxy.cors.dev/";

export default function LaravelNews({
  limit = 5,
  title = "Laravel News",
  subtitle = "Latest updates from the Laravel community",
  showDescription = true,
  showDate = true,
  className = "",
}) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchFeed() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${PROXY_URL}${FEED_URL}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Unable to fetch Laravel News. ${FEED_URL}`);
        }

        const xmlText = await response.text();
        const xml = new DOMParser().parseFromString(
          xmlText,
          "application/xml"
        );

        if (xml.querySelector("parsererror")) {
          throw new Error("Invalid RSS feed.");
        }

        const items = Array.from(xml.querySelectorAll("channel > item"));

        const parsedArticles = items.map((item) => {
          const description =
            item.querySelector("description")?.textContent || "";

          const content =
            item.getElementsByTagNameNS("*", "encoded")[0]?.textContent ||
            description;

          const htmlDocument = new DOMParser().parseFromString(
            content,
            "text/html"
          );

          const image =
            item.querySelector("enclosure[url]")?.getAttribute("url") ||
            htmlDocument.querySelector("img")?.getAttribute("src") ||
            null;

          return {
            title: item.querySelector("title")?.textContent?.trim() || "",
            link: item.querySelector("link")?.textContent?.trim() || "#",
            description: htmlDocument.body.textContent
              ?.replace(/\s+/g, " ")
              .trim() || "",
            image,
            date: item.querySelector("pubDate")?.textContent || "",
            author:
              item.getElementsByTagNameNS("*", "creator")[0]
                ?.textContent || "Laravel News",
          };
        });

        setArticles(parsedArticles);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchFeed();

    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <p className="text-center text-white feeds-container">
        <br/>Loading articles...
      </p>
    );
  }

  if (error) {
    return (
      <div className="inline-block p-5 my-12 rounded-lg white" style={{
        backgroundColor: "rgb(249, 51, 43)",
        marginTop: "1.5rem",
       }}>
        {error}
      </div>
    );
  }

  return (
    /*{ <div className="mb-6">
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
    </div> }*/
    <section className={className}>
      {articles.slice(0, limit).map((article, index) => (
        <article
          key={article.link || index}
          className="flex flex-col overflow-hidden transition bg-red-700 border shadow-lg border-white/10 rounded-xl"
        >
          {article.image && (
            <a
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={article.image}
                alt=""
                loading="lazy"
                className="object-cover w-full h-48"
              />
            </a>
          )}

          <div className="h-auto p-5">
            {showDate && article.date && (
              <time className="text-xs font-bold" style={{ color: "rgb(220, 38, 38)" }}>
                {new Date(article.date).toLocaleDateString()}
              </time>
            )}

            <h3 className="mt-2 text-lg font-semibold leading-snug">
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-900 hover:!text-red-600 sg"
              >
                {article.title}
              </a>
            </h3>

            {showDescription && (
              <p className="mt-3 text-sm leading-6 text-gray-600 line-clamp-3">
                {article.description}
              </p>
            )}

            <a
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-5 text-sm font-semibold text-red-600 hover:underline"
            >
              Read article →
            </a>
          </div>
        </article>
      ))}
    </section>
  );
}
