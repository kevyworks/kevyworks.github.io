
import { ArrowUpRight, X, Play } from "lucide-react";
import { useEffect, useState } from "react";

const FEED_URL =
  "https://www.youtube.com/feeds/videos.xml?channel_id=UC9-7SUI18aX1avUaqLgaIFA";

const PROXY_URL = "https://proxy.cors.dev/";

// YouTube RSS namespaces
const ATOM_NS = "http://www.w3.org/2005/Atom";
const YOUTUBE_NS = "http://www.youtube.com/xml/schemas/2015";
const MEDIA_NS = "http://search.yahoo.com/mrss/";

// Types
interface YouTubeVideo {
  id: string;
  title: string;
  link: string;
  description: string;
  thumbnail: string;
  published: string;
  author: string;
}

interface YouTubeChannelFeedProps {
  limit?: number;
  title?: string;
  showDescription?: boolean;
  showDate?: boolean;
  className?: string;
}

function getText(
  element: Element,
  namespace: string,
  tagName: string
): string {
  return (
    element.getElementsByTagNameNS(namespace, tagName)[0]
      ?.textContent?.trim() || ""
  );
}

export default function YouTubeChannelFeed({
  limit = 6,
  title = "Latest Videos",
  showDescription = true,
  showDate = true,
  className = "",
}: YouTubeChannelFeedProps) {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [channelName, setChannelName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedVideo, setSelectedVideo] =
    useState<YouTubeVideo | null>(null);

  // Fetch YouTube RSS Feed
  useEffect(() => {
    const controller = new AbortController();

    async function fetchVideos(): Promise<void> {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${PROXY_URL}${FEED_URL}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to fetch YouTube videos.");
        }

        const xmlText = await response.text();

        const xml = new DOMParser().parseFromString(
          xmlText,
          "application/xml"
        );

        if (xml.querySelector("parsererror")) {
          throw new Error("Invalid YouTube RSS feed.");
        }

        // Get channel name
        const author = xml.getElementsByTagNameNS(
          ATOM_NS,
          "author"
        )[0];

        setChannelName(
          author
            ? getText(author, ATOM_NS, "name")
            : "YouTube Channel"
        );

        // Extract video entries
        const entries = Array.from(
          xml.getElementsByTagNameNS(ATOM_NS, "entry")
        );

        const parsedVideos: YouTubeVideo[] = entries.map(
          (entry): YouTubeVideo => {
            const videoId = getText(
              entry,
              YOUTUBE_NS,
              "videoId"
            );

            const thumbnailElement =
              entry.getElementsByTagNameNS(
                MEDIA_NS,
                "thumbnail"
              )[0];

            const links = Array.from(
              entry.getElementsByTagNameNS(ATOM_NS, "link")
            );

            const videoLink =
              links.find(
                (link) =>
                  link.getAttribute("rel") === "alternate"
              )?.getAttribute("href") ||
              (videoId
                ? `https://www.youtube.com/watch?v=${videoId}`
                : "https://www.youtube.com");

            return {
              id: videoId,
              title: getText(entry, ATOM_NS, "title"),
              link: videoLink,
              description: getText(
                entry,
                MEDIA_NS,
                "description"
              ),
              thumbnail:
                thumbnailElement?.getAttribute("url") ||
                (videoId
                  ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
                  : ""),
              published: getText(entry, ATOM_NS, "published"),
              author:
                getText(
                  entry.getElementsByTagNameNS(
                    ATOM_NS,
                    "author"
                  )[0] || entry,
                  ATOM_NS,
                  "name"
                ) || "YouTube",
            };
          }
        );

        setVideos(parsedVideos);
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

    fetchVideos();

    return () => controller.abort();
  }, []);

  // Handle popup keyboard and background scrolling
  useEffect(() => {
    if (!selectedVideo) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedVideo(null);
      }
    };

    document.addEventListener("keydown", handleEscape);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedVideo]);

  // Format published date
  const formatDate = (date: string): string => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Open video popup
  const openVideo = (video: YouTubeVideo) => {
    setSelectedVideo(video);
  };

  // Loading state
  if (loading) {
    return (
      <div className="py-10 text-center text-white">
        Loading YouTube videos...
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-5 my-6 text-white bg-red-600 rounded-lg">
        <p>{error}</p>
      </div>
    );
  }

  // Video list
  return (
    <section className={className}>
      {/* Section Header */}
      <div className="items-center justify-between block w-full gap-4 mb-6">
        <div>
          <h2 className="mt-3 text-3xl font-medium tracking-tight sm:text-5xl sg">
            {title}
          </h2>

          {channelName && (
            <p className="flex gap-1.5 mt-1 leading-7 text-gray-400">
              Youtube Channel

              <a
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-indigo-300"
                href="https://www.youtube.com/@kevyworks-gaming"
              >
                {channelName}
                <ArrowUpRight size={15} />
              </a>
            </p>
          )}
        </div>
      </div>

      {/* Video Grid */}
      {videos.length === 0 ? (
        <p className="text-center text-white feeds-container">
          No videos available.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
          {videos.slice(0, limit).map((video) => (
            <article
              key={video.id || video.link}
              className="flex flex-col overflow-hidden transition bg-red-700 border shadow-lg border-white/10 rounded-xl hover:shadow-xl"
            >
              {/* Video Thumbnail */}
              <button
                type="button"
                onClick={() => openVideo(video)}
                aria-label={`Play ${video.title}`}
                className="relative block w-full overflow-hidden text-left group aspect-video"
              >
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  loading="lazy"
                  className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                />

                <span className="absolute inset-0 flex items-center justify-center transition bg-black/20 group-hover:bg-black/40">
                  <span className="flex items-center justify-center w-12 h-12 text-white transition bg-red-600 rounded-full group-hover:scale-110">
                    <Play
                      size={24}
                      fill="currentColor"
                    />
                  </span>
                </span>
              </button>

              {/* Video Details */}
              <div className="flex flex-col flex-1 p-5">
                {showDate && video.published && (
                  <time className="text-xs font-bold text-white">
                    {formatDate(video.published)}
                  </time>
                )}

                <h3 className="mt-2 text-lg font-semibold leading-snug">
                  <button
                    type="button"
                    onClick={() => openVideo(video)}
                    className="text-left hover:!text-red-600 text-white sg"
                  >
                    {video.title}
                  </button>
                </h3>

                {/* {showDescription && video.description && (
                  <p className="mt-3 text-sm leading-6 text-white/70 line-clamp-3">
                    {video.description}
                  </p>
                )} */}

                <button
                  type="button"
                  onClick={() => openVideo(video)}
                  className="items-center inline-block p-2 px-3 mt-2.5 text-xs text-center text-red-600 border border-red-600 hover:text-white hover:bg-red-600 rounded-xl w-fit"
                >
                  Watch video
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* YouTube Video Popup */}
      {selectedVideo && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setSelectedVideo(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedVideo.title}
            className="relative w-full max-w-4xl overflow-hidden shadow-2xl bg-gray-950 rounded-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Popup Header */}
            <div className="flex items-center justify-between gap-4 p-4">
              <h3 className="font-semibold text-white line-clamp-1">
                {selectedVideo.title}
              </h3>

              <button
                type="button"
                onClick={() => setSelectedVideo(null)}
                aria-label="Close video"
                className="flex-shrink-0 p-1 text-white transition rounded-full hover:text-red-400 hover:bg-white/10"
              >
                <X size={24} />
              </button>
            </div>

            {/* Embedded YouTube Player */}
            <div className="relative w-full bg-black aspect-video">
              <iframe
                key={selectedVideo.id}
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(
                  selectedVideo.id
                )}?autoplay=1&rel=0`}
                title={selectedVideo.title}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            {/* Popup Footer */}
            <div className="flex items-center justify-between gap-3 p-4">
              <span className="text-sm text-gray-400">
                {selectedVideo.author}
              </span>

              <a
                href={selectedVideo.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-red-400 hover:text-red-300"
              >
                Watch on YouTube ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
