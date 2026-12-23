import { ArrowUpRight } from "lucide-react";
import { useEffect, useState, useCallback } from "react";

// Configuration
const FEED_URL = "https://feed.laravel-news.com/";
const PROXY_URL = "https://proxy.cors.dev/";

// Types
interface LaravelNewsArticle {
  title: string;
  link: string;
  description: string;
  image: string | null;
  date: string;
  author: string;
}

interface LaravelNewsFeedsProps {
  limit?: number;
  showDescription?: boolean;
  showDate?: boolean;
  className?: string;
}

export default function LaravelNewsFeeds({
  limit = 6,
  showDescription = true,
  showDate = true,
  className = "",
}: LaravelNewsFeedsProps) {
  const [articles, setArticles] = useState<LaravelNewsArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // Use useCallback so the function can be called from both useEffect and the UI
  const fetchFeed = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${PROXY_URL}${FEED_URL}`,
        { signal }
      );

      if (!response.ok) {
        throw new Error(
          `Unable to fetch Laravel News. ${FEED_URL}`
        );
      }

      const xmlText = await response.text();

      const xml = new DOMParser().parseFromString(
        xmlText,
        "application/xml"
      );

      if (xml.querySelector("parsererror")) {
        throw new Error("Invalid RSS feed.");
      }

      const items = Array.from(
        xml.querySelectorAll("channel > item")
      );

      const parsedArticles: LaravelNewsArticle[] = items.map(
        (item): LaravelNewsArticle => {
          const description =
            item.querySelector("description")?.textContent || "";

          const content =
            item.getElementsByTagNameNS("*", "encoded")[0]
              ?.textContent || description;

          const htmlDocument = new DOMParser().parseFromString(
            content,
            "text/html"
          );

          const image =
            item.querySelector("enclosure[url]")
              ?.getAttribute("url") ||
            htmlDocument.querySelector("img")
              ?.getAttribute("src") ||
            null;

          return {
            title:
              item.querySelector("title")?.textContent?.trim() || "",

            link:
              item.querySelector("link")?.textContent?.trim() || "#",

            description:
              htmlDocument.body.textContent
                ?.replace(/\s+/g, " ")
                .trim() || "",

            image,

            date:
              item.querySelector("pubDate")?.textContent || "",

            author:
              item.getElementsByTagNameNS("*", "creator")[0]
                ?.textContent || "Laravel News",
          };
        }
      );

      setArticles(parsedArticles);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchFeed(controller.signal);
    return () => controller.abort();
  }, [fetchFeed]);

  // Loading state
  if (loading) {
    return (
      <p className="text-center text-white feeds-container">
        <br />
        Loading articles...
      </p>
    );
  }

  // Error state
  if (error) {
    return (
      <div
        className="inline-block p-5 my-12 text-white rounded-lg"
        style={{
          backgroundColor: "rgb(249, 51, 43)",
          marginTop: "1.5rem",
        }}
      >
        <div className="flex flex-col gap-3">
          <span>{error}</span>
          <button 
            onClick={() => fetchFeed()} 
            className="px-3 py-1 text-sm font-bold text-white bg-white/20 hover:bg-white/30 rounded transition w-fit"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Article list
  return (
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
                alt={article.title}
                loading="lazy"
                className="object-cover w-full h-48"
              />
            </a>
          )}

          <div className="h-auto p-5">
            {showDate && article.date && (
              <time className="text-xs font-bold text-white">
                {new Date(article.date).toLocaleDateString()}
              </time>
            )}

            <h3 className="mt-2 text-lg font-semibold leading-snug">
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:!text-red-600 sg"
              >
                {article.title}
              </a>
            </h3>

            {showDescription && (
              <p className="mt-3 text-sm leading-6 text-white-500 line-clamp-3">
                {article.description}
              </p>
            )}

            <div className="mt-10">
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-left text-red-600 w-fit"
              >
                Read article <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
