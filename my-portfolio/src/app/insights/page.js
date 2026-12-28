import Link from "next/link";
import JsonLd, { blogSchema } from "@/components/JsonLd";
import { formatDate, getAllPosts } from "@/lib/insights.mjs";

// Marketing route type: Blog index. Search and filters come later,
// once there are enough articles to need them.

const title = "Insights | CAD and Manufacturing Articles | Dream InReality";
const description =
  "Plain guides to getting your product made: what factories need before they can quote, drawings, materials, checking samples and what goes wrong.";

export const metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/insights",
    siteName: "Dream InReality",
    locale: "en_GB",
    type: "website",
    images: [
      {
        url: "/og-dream-inreality.jpg",
        width: 1200,
        height: 630,
        alt: "Dream InReality: your product idea, turned into files a factory can quote from",
      },
    ],
  },
  alternates: { canonical: "/insights" },
};

export default function Insights() {
  const posts = getAllPosts();

  return (
    <main className="page-dark min-h-screen">
      <JsonLd schema={blogSchema({ description, url: "/insights", posts })} />

      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
        <p className="eyebrow mb-4">
          <span className="text-accent-visual">Insights</span>
        </p>
        <h1 className="mb-6 text-display font-light lg:text-display-lg">
          Getting parts{" "}
          <span className="font-semibold text-accent-visual">made</span>
        </h1>
        <p className="mb-12 max-w-[70ch] text-muted-inverse">
          Notes from CAD and supplier work: what factories need before they
          can quote, what goes wrong between drawing and sample, and how to
          check parts before they ship.
        </p>

        <ul className="space-y-6">
          {posts.map((post) => (
            <li key={post.slug}>
              <article className="panel group relative transition-colors duration-150 hover:border-accent-visual">
                <p className="eyebrow mb-3">
                  {post.category} · <time dateTime={post.date}>{formatDate(post.date)}</time>{" "}
                  · {post.minutes} min read
                </p>
                <h2 className="mb-3 text-title font-light">
                  <Link
                    href={post.url}
                    className="focus-ring rounded after:absolute after:inset-0 after:rounded-lg"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="mb-4 max-w-[70ch] text-muted-inverse">
                  {post.summary}
                </p>
                <span
                  aria-hidden="true"
                  className="text-sm font-semibold text-accent-visual"
                >
                  Read the article →
                </span>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
