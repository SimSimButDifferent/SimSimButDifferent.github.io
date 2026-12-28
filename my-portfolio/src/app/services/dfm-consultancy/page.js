import Link from "next/link";
import JsonLd, { serviceSchema, faqPageSchema } from "@/components/JsonLd";
import ScrollScene from "@/components/ScrollScene";
import ScrollPane from "@/components/ScrollPane";
import SnapScroll from "@/components/SnapScroll";
import ProcessPath from "@/components/ProcessPath";
import { serviceRoute } from "@/data/serviceRoute";
import { beats, label, stills } from "./sceneConfig";

const description =
  "DFM reviews for UK product businesses: manufacturability checks on your CAD models, with a written report and revised SLDPRT/SLDASM files and PDF drawings.";

// Shared route for the "Who it is for" figure (src/data/serviceRoute.js),
// with the clients who usually arrive at this stage.
const route = serviceRoute("dfm", ["Inventors", "Startups", "Manufacturers", "Workshops"]);

const faqs = [
  {
    question: "What do I need to send for a DFM review?",
    answer:
      "Your CAD files (native SolidWorks or STEP), any existing drawings, and a note of the intended manufacturing process, material and production volume. If some of that is undecided, say so. Process selection can be part of the review.",
  },
  {
    question: "How long does a DFM review take?",
    answer:
      "It depends on part count and complexity. You get an estimate and a target date before any work starts, and you'll hear first if either is going to move.",
  },
  {
    question: "Who owns the files afterwards?",
    answer:
      "The report, revised native SLDPRT/SLDASM files and drawings are sent to you to use. Ownership is agreed with you in writing before work starts.",
  },
  {
    question: "Will you sign an NDA?",
    answer:
      "You'll be offered an NDA in the first reply to your enquiry. Rather not share the idea yet? Just say what you need.",
  },
  {
    question: "What if my parts were designed in other CAD software?",
    answer:
      "STEP or IGES exports work for review. Revised geometry is returned as SolidWorks files plus STEP, so your own CAD system can read the changes.",
  },
  {
    question: "How is it charged?",
    answer:
      "By the day. You get an estimate for each section before it starts, and a warning at 75% if it's likely to go over. On your first day, you pay for half and get the full day.",
  },
];

export const metadata = {
  title: "DFM Consultancy UK for Product Businesses | Dream InReality",
  description,
  openGraph: {
    title: "DFM Consultancy UK for Product Businesses | Dream InReality",
    description,
    url: "/services/dfm-consultancy",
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
    canonical: "/services/dfm-consultancy",
  },
};

export default function DfmConsultancy() {
  return (
    <main className="page-dark snap-page min-h-screen">
      <JsonLd
        schema={serviceSchema({
          name: "DFM Consultancy",
          description,
          url: "/services/dfm-consultancy",
        })}
      />
      <JsonLd schema={faqPageSchema(faqs)} />
      <SnapScroll />

      <ScrollScene
        slug="dfm-consultancy"
        beats={beats}
        stills={stills}
        label={label}
      >
        <ScrollPane step="01 · DFM consultancy" still={stills[0]} snap={false}>
          <h1 className="mb-6 text-display font-light lg:text-display-lg">
            <span className="font-semibold text-accent-visual">DFM</span>{" "}
            Consultancy UK
          </h1>
          <p className="max-w-[70ch]">
            A design for manufacture (DFM) review examines your CAD models
            and drawings against the process that will make them (injection moulding, CNC machining, sheet metal or 3D printing) and returns a written report of the changes that will reduce tooling
            cost, unit cost and scrap. It is for product businesses that
            have a design and want it checked before committing to tooling
            or a production order.
          </p>
          <div className="mt-8">
            <Link href="/contact" className="btn-inverse">
              Send your brief
            </Link>
          </div>
        </ScrollPane>

        <ScrollPane step="02 · The review" still={stills[1]}>
          <h2 className="mb-4 text-title font-light">How it works</h2>
          <ol className="max-w-[70ch] list-decimal space-y-3 pl-6 marker:text-accent-visual">
            <li>
              Send your CAD files (SolidWorks or STEP), drawings and intended
              manufacturing process through the{" "}
              <Link href="/contact" className="link-inverse">
                contact page
              </Link>
              .
            </li>
            <li>
              You get an estimate and a target date for each section. If either
              is going to move, you&apos;ll hear first.
            </li>
            <li>
              The review runs against your chosen process and volume;
              questions are raised as they arise, not saved for the end.
            </li>
            <li>
              You receive the report, revised models and updated drawings,
              with a call to walk through the findings if you want one.
            </li>
          </ol>
        </ScrollPane>

        <ScrollPane step="03 · The files" still={stills[2]}>
          <h2 className="mb-4 text-title font-light">What is delivered</h2>
          <ul className="max-w-[70ch] list-disc space-y-3 pl-6 marker:text-accent-visual">
            <li>
              A written DFM report (PDF) listing each issue found (wall
              thickness, draft angles, undercuts, tolerance stack-ups,
              fastener and assembly problems), with a recommended fix for
              each.
            </li>
            <li>
              Revised part and assembly models as native SLDPRT/SLDASM files,
              with STEP exports for other CAD systems.
            </li>
            <li>
              Updated dimensioned PDF drawings where the changes affect an
              existing drawing pack, with DXF profiles for sheet-metal or
              flat-cut parts.
            </li>
          </ul>
          <ul
            aria-label="File formats delivered"
            className="mt-6 flex flex-wrap gap-2"
          >
            <li className="chip">PDF report</li>
            <li className="chip">SLDPRT</li>
            <li className="chip">STEP</li>
          </ul>
        </ScrollPane>
      </ScrollScene>

      <section className="snap-frame mx-auto flex max-w-4xl flex-col justify-center px-4 py-16 sm:px-6 lg:min-h-screen">
        <div className="panel text-center">
          <h2 className="mb-4 text-title font-light">Who it is for</h2>
          <p className="mx-auto max-w-[70ch]">
            Product startups preparing for a first production run, small
            manufacturers taking on a design from a client, workshop
            businesses moving a one-off into batch production, and inventors
            who have a working prototype and need it made repeatably. If the
            design work itself is still to be done,{" "}
            <Link href="/services/solidworks-design" className="link-inverse">
              SolidWorks design
            </Link>{" "}
            covers the modelling, and a{" "}
            <Link
              href="/services/construction-drawings"
              className="link-inverse"
            >
              construction drawing pack
            </Link>{" "}
            takes the reviewed design to the factory.
          </p>
          <ProcessPath stages={route} caption="Where a DFM review sits" />
        </div>
      </section>

      <section className="snap-frame mx-auto flex max-w-6xl flex-col justify-center px-4 py-16 sm:px-6 lg:min-h-screen lg:py-8">
        <div className="panel">
          <h2 className="mb-6 text-center text-title font-light lg:mb-4">
            Frequently asked questions
          </h2>
          <div className="lg:grid lg:grid-cols-2 lg:gap-x-12">
            {faqs.map(({ question, answer }) => (
              <div key={question} className="border-t border-line py-5 first:border-t-0 first:pt-0 last:pb-0 lg:border-t-0 lg:py-3 lg:first:pt-3 lg:last:pb-3">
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
