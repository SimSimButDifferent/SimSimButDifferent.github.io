import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import CopyButton from "./CopyButton";

// Renders the block tree from src/lib/markdown.mjs in the dark theme.
// Article h1 comes from the page, so Markdown "##" maps to <h2>.

function Inline({ nodes }) {
  return nodes.map((node, i) => {
    switch (node.type) {
      case "strong":
        return (
          <strong key={i} className="font-semibold text-ink-inverse">
            <Inline nodes={node.children} />
          </strong>
        );
      case "em":
        return (
          <em key={i}>
            <Inline nodes={node.children} />
          </em>
        );
      case "code":
        return (
          <code
            key={i}
            className="break-words rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[0.9em]"
          >
            {node.value}
          </code>
        );
      case "link":
        return node.href.startsWith("/") ? (
          <Link key={i} href={node.href} className="link-inverse">
            <Inline nodes={node.children} />
          </Link>
        ) : (
          <a
            key={i}
            href={node.href}
            className="link-inverse"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Inline nodes={node.children} />
          </a>
        );
      default:
        return <Fragment key={i}>{node.value}</Fragment>;
    }
  });
}

function Block({ block }) {
  switch (block.type) {
    case "heading": {
      if (block.depth <= 2) {
        return (
          <h2
            id={block.id}
            className="mb-4 mt-14 scroll-mt-8 border-t border-line pt-10 text-title font-light"
          >
            <Inline nodes={block.children} />
          </h2>
        );
      }
      return (
        <h3
          id={block.id}
          className="mb-3 mt-10 scroll-mt-8 text-title-sm font-semibold"
        >
          <Inline nodes={block.children} />
        </h3>
      );
    }
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag
          className={`mb-6 space-y-2 pl-6 marker:text-accent-visual ${
            block.ordered ? "list-decimal" : "list-disc"
          }`}
        >
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              <Inline nodes={item} />
            </li>
          ))}
        </Tag>
      );
    }
    case "blockquote":
      return (
        <aside className="mb-6 border-l-2 border-accent-visual bg-surface px-5 py-4 text-muted-inverse">
          <Inline nodes={block.children} />
        </aside>
      );
    case "code":
      return (
        <div className="relative mb-6">
          <pre className="whitespace-pre-wrap break-words rounded-lg border border-line bg-surface p-5 pr-24 font-mono text-sm leading-relaxed">
            <code>{block.value}</code>
          </pre>
          <CopyButton text={block.value} />
        </div>
      );
    case "image":
      return (
        <figure className="my-8">
          <Image
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            sizes="(min-width: 768px) 70ch, 100vw"
            className="h-auto w-full rounded-lg border border-line"
          />
          {block.caption && (
            <figcaption className="mt-3 text-sm text-muted-inverse">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    case "rule":
      return <hr className="my-12 border-line" />;
    default:
      return (
        <p className="mb-5">
          <Inline nodes={block.children} />
        </p>
      );
  }
}

export default function Markdown({ blocks }) {
  return blocks.map((block, i) => <Block key={i} block={block} />);
}
