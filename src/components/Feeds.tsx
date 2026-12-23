import LaravelNewsFeeds from "./LaravelNewsFeeds";
import SectionHeading from "./SectionHeading";
import YouTubeChannelFeed from "./YouTubeChannelFeed";

export default function Feeds() {
  return (
    <section id="feeds" className="py-24 container-x sm:py-32">
      <SectionHeading eyebrow="Feeds" title="Youtube Videos, Laravel News Feeds" text="Latest Youtube Videos, Laravel News, and More!" />
      <LaravelNewsFeeds
        limit={4}
        className="grid grid-cols-1 gap-5 mt-5 md:grid-cols-2 lg:grid-cols-2"
      />
      <YouTubeChannelFeed
        limit={4}
        title="Youtube Videos"
        className="mt-10"
      />
    </section>
  );
}