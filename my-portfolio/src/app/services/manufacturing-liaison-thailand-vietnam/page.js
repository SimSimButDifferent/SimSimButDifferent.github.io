import Image from "next/image";
import Link from "next/link";
import JsonLd, { serviceSchema, faqPageSchema } from "@/components/JsonLd";
import ScrollScene from "@/components/ScrollScene";
import ScrollPane from "@/components/ScrollPane";
import SnapScroll from "@/components/SnapScroll";
import ProcessPath from "@/components/ProcessPath";
import { beats, label, stills } from "./sceneConfig";

const url = "/services/manufacturing-liaison-thailand-vietnam";

const title = "Thailand & Vietnam Manufacturing Liaison | Dream InReality";

const description =
  "Factory liaison in Thailand and Vietnam for UK product businesses: drawing queries answered, revisions issued and samples checked by the engineer who drew them.";

// Route from design to production for the "Who it is for" figure. Clients sit
// at the stage they usually arrive at, matching the paragraph above it.
const route = [
  { name: "Design", href: "/services/solidworks-design" },
  { name: "DFM review", href: "/services/dfm-consultancy" },
  { name: "Drawings", href: "/services/construction-drawings" },
  {
    name: "Factory liaison",
    current: true,
    clients: ["Startups", "Manufacturers"],
  },
  { name: "Production" },
];

const faqs = [
  {
    question: "What does manufacturing liaison cover?",
    answer:
      "Sending the drawing pack to the factory, answering its technical questions, issuing drawing revisions and keeping you updated. It does not include negotiating price or arranging freight.",
  },
  {
    question: "Do I have to use a factory you know?",
    answer:
      "No. Liaison works with the factory you have chosen. If you have none, an introduction to a factory contact can be made.",
  },
  {
    question: "Can you liaise on drawings someone else made?",
    answer:
      "Yes, after a review of the drawings, so that the answers given to the factory are reliable.",
  },
  {
    question: "How is it charged?",
    answer:
      "Hourly for small batches, or a monthly retainer where production is ongoing. Factory visits are a fixed fee plus travel at cost. All of it is agreed in a quote before work starts.",
  },
  {
    question: "What does a factory visit include?",
    answer:
      "Travel to the factory, samples measured and checked against the drawing, and a written report with photographs.",
  },
  {
    question: "Who pays the factory?",
    answer:
      "You do, directly. Dream InReality takes no commission from factories.",
  },
  {
    question: "Do you work with factories outside Thailand and Vietnam?",
    answer:
      "Contacts extend to China, and liaison by email and video call works with a factory anywhere. Visits outside Thailand and Vietnam are quoted case by case.",
  },
  {
    question: "Will you sign an NDA?",
    answer:
      "NDAs are routinely signed — send yours with your enquiry, before sharing any files.",
  },
];

export const metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url,
    siteName: "Dream InReality",
    locale: "en_GB",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Dream InReality impossible-cube logo, rendered",
      },
    ],
  },
  alternates: {
    canonical: url,
  },
};

const frame =
  "snap-frame mx-auto flex flex-col justify-center px-4 py-16 sm:px-6 lg:min-h-screen";

export default function ManufacturingLiaison() {
  return (
    <main className="page-dark snap-page min-h-screen">
      <JsonLd
        schema={serviceSchema({
          name: "Manufacturing Liaison in Thailand and Vietnam",
          description,
          url,
        })}
      />
      <JsonLd schema={faqPageSchema(faqs)} />
      <SnapScroll />

      <ScrollScene
        slug="manufacturing-liaison"
        beats={beats}
        stills={stills}
        label={label}
      >
        <ScrollPane
          step="01 · Manufacturing liaison"
          still={stills[0]}
          snap={false}
        >
          <h1 className="mb-6 text-display font-light lg:text-display-lg">
            <span className="font-semibold text-accent-visual">
              Manufacturing liaison
            </span>{" "}
            in Thailand and Vietnam
          </h1>
          <p className="max-w-[70ch]">
            When a factory in Thailand or Vietnam starts working out how to
            make your part, questions come back: a tolerance it cannot hold, a
            radius its tooling does not have, a material it wants to
            substitute. Manufacturing liaison means those questions go to the
            SolidWorks engineer who drew the part. Each one is answered, the
            drawing is revised where it needs to be, and you are told what
            changed and why. It is for UK product businesses having parts made
            in South-East Asia who would rather not manage the technical
            back-and-forth themselves.
          </p>
          <div className="mt-8">
            <Link href="/contact" className="btn-inverse">
              Send your brief
            </Link>
          </div>
        </ScrollPane>

        <ScrollPane step="02 · The conversation" still={stills[1]}>
          <h2 className="mb-4 text-title font-light">How it works</h2>
          <ol className="max-w-[70ch] list-decimal space-y-3 pl-6 marker:text-accent-visual">
            <li>
              Send your brief through the{" "}
              <Link href="/contact" className="link-inverse">
                contact page
              </Link>
              : the part, the factory if you have one, and the stage you are
              at.
            </li>
            <li>
              You receive a quote: hourly for a small batch, or a monthly
              retainer for ongoing production.
            </li>
            <li>
              The drawing pack goes to the factory. Its questions are answered
              directly, and you are copied in or sent a summary, as you prefer.
            </li>
            <li>
              Where a drawing needs to change, the revision is made by the
              engineer who drew it, then issued and logged.
            </li>
            <li>
              When samples are ready, they are checked from photographs and
              measurements, or in person on a factory visit.
            </li>
          </ol>
        </ScrollPane>

        <ScrollPane step="03 · The record" still={stills[2]}>
          <h2 className="mb-4 text-title font-light">What is delivered</h2>
          <ul className="max-w-[70ch] list-disc space-y-3 pl-6 marker:text-accent-visual">
            <li>
              A query log: each question the factory raised, the answer given
              and the date.
            </li>
            <li>
              Revised drawings as a PDF pack with revision history, plus
              updated SLDPRT/SLDASM and STEP files where the model changed.
            </li>
            <li>
              A sample inspection report (PDF) where a factory visit or sample
              check is part of the job.
            </li>
          </ul>
          <ul
            aria-label="Records delivered"
            className="mt-6 flex flex-wrap gap-2"
          >
            <li className="chip">Query log</li>
            <li className="chip">Revised PDF pack</li>
            <li className="chip">Inspection report</li>
          </ul>
        </ScrollPane>
      </ScrollScene>

      <section className={`${frame} max-w-4xl`}>
        <div className="panel md:grid md:grid-cols-[minmax(0,1fr)_17rem] md:items-center md:gap-8">
          <div>
            <h2 className="mb-4 text-title font-light">
              Factory visits and sample inspection
            </h2>
            <p className="max-w-[70ch]">
              Where it matters to see the parts before they ship, Simeon
              visits the factory in person. Samples are measured and checked
              against the drawing, and you receive a written report with
              photographs listing what passes, what does not and what the
              factory has agreed to change. Visits are available in Thailand
              and Vietnam and are charged as a fixed fee plus travel at cost.
            </p>
          </div>
          <Image
            src="/images/services/factory-inspection.jpg"
            alt="Simeon Campbell measuring a cast weight plate with vernier callipers on the factory floor, inspection sheets beside it"
            width={960}
            height={1200}
            sizes="(min-width: 768px) 272px, 100vw"
            className="mt-6 h-auto w-full max-w-xs rounded-lg border border-line md:mt-0"
          />
        </div>
      </section>

      <section className={`${frame} max-w-4xl`}>
        <div className="panel text-center">
          <h2 className="mb-4 text-title font-light">Who it is for</h2>
          <p className="mx-auto max-w-[70ch]">
            Product startups placing a first order with an overseas factory,
            small manufacturers moving a part to a supplier in Thailand or
            Vietnam, and clients whose{" "}
            <Link
              href="/services/construction-drawings"
              className="link-inverse"
            >
              construction drawings
            </Link>{" "}
            were made here and are now going to production. If you have no
            factory yet, an introduction can be made to a contact for
            injection moulding, CNC milling and turning, iron casting, 3D
            printing or plywood work. If the design has not been checked
            against the factory&apos;s process, a{" "}
            <Link href="/services/dfm-consultancy" className="link-inverse">
              DFM review
            </Link>{" "}
            comes first. If you would rather deal with the factory yourself,
            the drawing pack is yours to send.
          </p>
          <ProcessPath stages={route} caption="Where factory liaison sits" />
        </div>
      </section>

      {/* Eight questions: two columns from lg up, so the frame fits one
          screen and the snap step does not skip past the lower half. */}
      <section className={`${frame} max-w-6xl lg:py-8`}>
        <div className="panel">
          <h2 className="mb-6 text-center text-title font-light lg:mb-4">
            Frequently asked questions
          </h2>
          <div className="lg:grid lg:grid-cols-2 lg:gap-x-12">
            {faqs.map(({ question, answer }) => (
              <div
                key={question}
                className="border-t border-line py-5 first:border-t-0 first:pt-0 last:pb-0 lg:border-t-0 lg:py-3 lg:first:pt-3 lg:last:pb-3"
              >
                <h3 className="mb-2 pb-0 text-title-sm font-semibold">
                  {question}
                </h3>
                <p className="max-w-[70ch] text-muted-inverse">{answer}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-12 text-center lg:pt-8">
          <Link href="/contact" className="btn-inverse">
            Send your brief
          </Link>
        </div>
      </section>
    </main>
  );
}
