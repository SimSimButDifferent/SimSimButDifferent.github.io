import Link from "next/link";

export const metadata = {
  title: "Page Not Found | Dream InReality",
  description:
    "That page doesn't exist. Browse 3D CAD design services from Dream InReality or get in touch about a project.",
};

export default function NotFound() {
  return (
    <main className="page-dark flex min-h-[70vh] items-center px-4 py-16 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <p className="eyebrow mb-4">
          <span className="text-accent-visual">Page not found</span>
        </p>
        <h1 className="mb-6 text-title font-light sm:text-display">
          That page doesn&apos;t exist
        </h1>
        <p>
          Try the home page, or{" "}
          <Link href="/contact" className="link-inverse">
            say what you were looking for
          </Link>
          .
        </p>
        <Link href="/" className="btn-inverse mt-8">
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
