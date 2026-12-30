import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd, { articleSchema } from "@/components/JsonLd";
import Markdown from "@/components/Markdown";
import { formatDate, getAllPosts, getPost } from "@/lib/insights.mjs";

// Marketing route type: Blog post. Article column at ~70ch, a contents
// list beside it from lg up, then a brief CTA and the other articles.

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    authors: [{ name: "Simeon Campbell", url: "/about" }],
    openGraph: {
      title: post.title,
      description: post.description,
      url: post.url,
      siteName: "Dream InReality",
      locale: "en_GB",
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated,
      authors: ["Simeon Campbell"],
      images: [
        {
          url: "/og-dream-inreality.jpg",
          width: 1200,
          height: 630,
          alt: "Dream InReality: your product idea, turned into files a factory can quote from",
        },
      ],
    },
    alternates: { canonical: post.url },
  };
}

export default async function InsightPost({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const contents = post.blocks.filter(
    (block) => block.type === "heading" && block.depth === 2
  );
  const others = getAllPosts().filter((entry) => entry.slug !== post.slug);

  return (
    <main className="page-dark min-h-screen">
      <JsonLd schema={articleSchema(post)} />

      <article className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="lg:grid lg:grid-cols-[13rem_minmax(0,70ch)] lg:justify-center lg:gap-x-12">
        <header className="mx-auto mb-12 max-w-[70ch] lg:col-start-2 lg:mx-0">
          <p className="eyebrow mb-4">
            <Link href="/insights" className="focus-ring rounded text-accent-visual hover:text-cyan-300">
              Insights
            </Link>{" "}
            · {post.category}
          </p>
          <h1 className="mb-6 text-display font-light lg:text-display-lg">
            {post.title}
          </h1>
          <p className="text-sm text-muted-inverse">
            Simeon Campbell ·{" "}
            <time dateTime={post.date}>{formatDate(post.date)}</time> ·{" "}
            {post.minutes} min read
          </p>
        </header>
          {contents.length > 2 && (
            <nav
              aria-label="Contents"
              className="mb-10 hidden lg:col-start-1 lg:row-start-2 lg:block"
            >
              <div className="sticky top-8">
                <p className="eyebrow mb-3">Contents</p>
                <ol className="space-y-1 border-l border-line text-sm">
                  {contents.map((heading) => (
                    <li key={heading.id}>
                      <a
                        href={`#${heading.id}`}
                        className="focus-ring -ml-px block border-l border-transparent py-1.5 pl-4 text-muted-inverse transition-colors duration-150 hover:border-accent-visual hover:text-ink-inverse"
                      >
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          )}

          <div className="mx-auto max-w-[70ch] lg:col-start-2 lg:row-start-2 lg:mx-0">
            <Markdown blocks={post.blocks} />

            <div className="mt-10">
              <Link href="/contact" className="btn-inverse">
                Send your brief
              </Link>
            </div>
          </div>
        </div>
      </article>

      {others.length > 0 && (
        <section
          aria-labelledby="more-insights"
          className="border-t border-line"
        >
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
            <h2 id="more-insights" className="mb-6 text-title font-light">
              More insights
            </h2>
            <ul className="space-y-4">
              {others.slice(0, 3).map((entry) => (
                <li key={entry.slug}>
                  <Link href={entry.url} className="link-inverse">
                    {entry.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
