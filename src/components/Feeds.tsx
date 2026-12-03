import LaravelNewsFeeds from "./LaravelNewsFeeds";
import SectionHeading from "./SectionHeading";

export default function Feeds() {
  return (
    <section id="feeds" className="py-24 container-x sm:py-32">
      <SectionHeading eyebrow="Tech News & Feeds" title="Laravel Community Updates" text="News, tutorials and Laravel ecosystem updates." />
      <LaravelNewsFeeds
        limit={8}
        showDescription={true}
        showDate={true}
        className="grid grid-cols-1 gap-5 mt-5 md:grid-cols-2 lg:grid-cols-2"
      />
    </section>
  );
}