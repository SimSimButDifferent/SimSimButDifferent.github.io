import ContactScene from "@/components/ContactScene";
import JsonLd, { contactPageSchema } from "@/components/JsonLd";

const description =
  "Tell Dream InReality what you want to make. A photo and a rough sketch will do. The first 30-minute call is free, and the first reply offers an NDA.";

const nextSteps = [
  "You get a reply that offers an NDA.",
  "You have a free 30-minute call about the product.",
  "You get an estimate for the first section. On your first day, you pay for half and get the full day.",
];

export const metadata = {
  title: "Contact Dream InReality | 3D CAD Design Enquiries, Kent UK",
  description,
  openGraph: {
    title: "Contact Dream InReality | 3D CAD Design Enquiries, Kent UK",
    description,
    url: "/contact",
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
  alternates: {
    canonical: "/contact",
  },
};

const PHONE = { href: "tel:+441233234583", label: "+44 (0)1233 234583" };
const WHATSAPP = {
  href: "https://wa.me/447428422450",
  label: "+44 7428 422 450",
};
const EMAIL = "dreaminrealitycad@gmail.com";
const ADDRESS = "Swan Lane, Sellindge, Ashford, Kent";

const detailLink =
  "link-inverse inline-flex min-h-[44px] items-center rounded-sm [overflow-wrap:anywhere]";

export default function Contact() {
  return (
    <main className="page-dark min-h-screen pb-16">
      <JsonLd schema={contactPageSchema({ description, url: "/contact" })} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl pt-4 lg:pt-6">
          <ContactScene />
        </div>

        <div className="mt-8 lg:mt-10 lg:grid lg:grid-cols-12 lg:items-stretch lg:gap-8">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-4">
              <span className="text-accent-visual">Start here</span>
            </p>
            <h1 className="mb-6 text-display font-light lg:text-display-lg">
              Tell{" "}
              <span className="font-semibold text-accent-visual">
                Dream InReality
              </span>{" "}
              what you want to make
            </h1>
            <p className="max-w-[70ch]">
              A photo and a rough sketch will do. If you already have a sample,
              drawings or CAD files, send those too. No need to know the file
              types.
            </p>

            <address className="not-italic">
              <dl className="mt-8 space-y-4">
                <div>
                  <dt className="eyebrow">WhatsApp</dt>
                  <dd>
                    <a
                      href={WHATSAPP.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={detailLink}
                    >
                      {WHATSAPP.label}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">Email</dt>
                  <dd>
                    <a href={`mailto:${EMAIL}`} className={detailLink}>
                      {EMAIL}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">Phone</dt>
                  <dd>
                    <a href={PHONE.href} className={detailLink}>
                      {PHONE.label}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">UK business address</dt>
                  <dd className="mt-1">{ADDRESS}</dd>
                </div>
              </dl>
            </address>

            <div className="mt-8">
              <a href={`mailto:${EMAIL}`} className="btn-inverse">
                Email your idea
              </a>
            </div>
          </div>

          <div className="mt-12 lg:col-span-5 lg:mt-0">
            <section className="panel" aria-labelledby="next-title">
              <h2 id="next-title" className="mb-4 text-title font-light">
                What happens next
              </h2>
              <ol className="list-decimal space-y-3 pl-6 marker:text-accent-visual">
                {nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="mt-6 border-t border-line pt-6">
                Rather not share the idea yet? Just say what you need, and the
                first reply will include an NDA.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
