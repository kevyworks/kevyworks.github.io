
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";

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
  limit = 5,
  showDescription = true,
  showDate = true,
  className = "",
}: LaravelNewsFeedsProps) {
  const [articles, setArticles] = useState<LaravelNewsArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchFeed(): Promise<void> {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${PROXY_URL}${FEED_URL}`,
          { signal: controller.signal }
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
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchFeed();

    return () => controller.abort();
  }, []);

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
        {error}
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

            <div>
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 mt-10 text-xs text-left text-red-600 w-fit"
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
