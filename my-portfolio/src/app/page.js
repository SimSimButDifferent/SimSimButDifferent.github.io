import HeroCube from "@/components/HeroCube";
import Link from "next/link";
import JsonLd, { professionalServiceSchema } from "@/components/JsonLd";
import SnapScroll from "@/components/SnapScroll";
import DesignFlow from "@/components/DesignFlow";
import IntroFigure from "@/components/IntroFigure";
import ServiceCard from "@/components/ServiceCard";
import TestimonialCard from "@/components/TestimonialCard";
import { stages } from "@/data/designFlow.mjs";

const description =
  "SolidWorks 3D CAD modelling for UK product businesses: native SLDPRT/SLDASM models, STEP and DXF exports, PDF drawing packs and photorealistic renders.";

const formats = ["SLDPRT", "SLDASM", "STEP", "DXF", "PDF"];

// How a client is dealt with: each line must stay true on every job.
const workingTerms = [
  {
    title: "Try it for a day",
    text: "Pay for half a day and get a full day's work. If it's not right, walk away.",
  },
  {
    title: "See where things are",
    text: "You get a live project sheet with hours, notes and milestones. Open it whenever you like.",
  },
  {
    title: "Hear about changes first",
    text: "At 75% of the budget for each section, you get a warning and a new estimate if it's likely to go over.",
  },
  {
    title: "Start with a call",
    text: "The first 30 minutes are free.",
  },
];

const testimonials = [
  {
    logo: "/images/mws_logo.png",
    logoAlt: "Microworkshops website",
    logoWidth: 300,
    logoHeight: 83,
    website: "https://microworkshops.co.uk/",
    name: "Elliot @ Microworkshops",
    pull: "Simeon has tons of good qualities but the ones I appreciate the most are his consistency, honesty and sense of decency. True team player.",
    quotes: [
      'After doing several smaller jobs he was then responsible for the company\'s two main CAD accounts which worked really well. This happened faster than my own progression which proved to me he is a fast learner.',
    ],
  },
  {
    logo: "/images/shade_spec.png",
    logoAlt: "Shade Specialists website",
    logoWidth: 186,
    logoHeight: 70,
    website: "https://shadespecialists.co.uk/",
    name: "Rupert @ Bambrella / ShadeSpecialists",
    pull: "We would certainly recommend him and would be happy to work with him again.",
    quotes: [
      'We have worked with Simeon Campbell on a number of design projects. Simeon completed any design work we sent to him quickly and to a consistently high standard.',
    ],
  },
];

// The homepage is navy throughout. Declaring dark support stops phone
// browsers' forced dark modes (Chrome Auto Dark, Samsung Internet) from
// re-colouring it, which turned the light service icons black.
export const viewport = { colorScheme: "dark" };

export const metadata = {
  title: "3D CAD Modelling Services UK: SLDPRT, STEP | Dream InReality",
  description,
  openGraph: {
    title: "3D CAD Modelling Services UK: SLDPRT, STEP | Dream InReality",
    description,
    url: "/",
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
  twitter: {
    card: "summary_large_image",
    title: "3D CAD Modelling Services UK: SLDPRT, STEP | Dream InReality",
    description,
    images: [
      {
        url: "/og-dream-inreality.jpg",
        alt: "Dream InReality: your product idea, turned into files a factory can quote from",
      },
    ],
  },
  alternates: {
    canonical: "/",
  },
};

function Eyebrow({ children }) {
  return (
    <p className="eyebrow mb-4">
      <span className="text-accent-visual">{children}</span>
    </p>
  );
}

// Full-height frame below the hero. Each one snaps into place from lg up.
const frame =
  "snap-frame mx-auto flex flex-col justify-center px-4 py-16 sm:px-6 lg:min-h-screen lg:px-8";

const headline = "text-title font-light sm:text-display lg:text-display-lg";

export default function Home() {
  return (
    <main className="page-dark snap-page min-h-screen">
      <JsonLd schema={professionalServiceSchema({ description })} />
      <SnapScroll />

      {/* 01 · Hero: grid, glow, light sweep and dimensions around the cube.
          The render itself stays still (turning it breaks the illusion).
          Below md, on screens at least 600px tall, it tucks 40px under the
          two-line navbar, so the taller bar does not push the page down. */}
      <section className="relative min-h-screen overflow-hidden bg-navy [@media(max-width:767.98px)_and_(min-height:600px)]:-mt-10">
        <HeroCube />

        <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 pb-[30vh] text-center sm:items-start sm:px-10 sm:pb-0 sm:text-left lg:px-16">
          <p className="eyebrow mb-2 text-sm">Dream InReality</p>
          <h1>
            <span
              className={`block ${headline} py-2 font-semibold text-accent-visual`}
            >
              Your product idea,
            </span>{" "}
            <span className={`block max-w-xl ${headline}`}>
              turned into files a factory can quote from.
            </span>
          </h1>
          <p className="mt-4 max-w-xl">
            If cost or date moves, you&apos;ll know first.
          </p>
          <div className="mt-8">
            <Link href="/contact" className="btn-inverse">
              Send your brief
            </Link>
          </div>
        </div>
      </section>

      {/* 02 · How it works with you */}
      <section className={`${frame} max-w-5xl`}>
        <Eyebrow>01 · Working together</Eyebrow>
        <h2 className="mb-8 text-title font-light">How it works with you</h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {workingTerms.map(({ title, text }) => (
            <li key={title} className="panel">
              <h3 className="mb-2 text-title-sm font-semibold">{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <Link href="/contact" className="btn-inverse">
            Send your brief
          </Link>
        </div>
      </section>

      {/* 03 · Testimonials */}
      <section className={`${frame} max-w-5xl`}>
        <Eyebrow>02 · References</Eyebrow>
        <h2 className="mb-8 text-title font-light">Testimonials</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {testimonials.map((testimonial) => (
            <TestimonialCard key={testimonial.name} {...testimonial} />
          ))}
        </div>
      </section>

      {/* 04 · Intro */}
      <section className={`${frame} max-w-6xl`}>
        <div className="panel lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-7">
            <Eyebrow>03 · The practice</Eyebrow>
            <h2 className="mb-6 text-display font-light lg:text-display-lg">
              <span className="font-semibold text-accent-visual">3D CAD</span>{" "}
              Modelling Services UK
            </h2>
            <div className="max-w-[70ch] space-y-4">
              <p>
                Dream InReality is for UK business owners who want to make
                their own product and have never dealt with a factory, and for
                manufacturers who need CAD or drawings for a customer&apos;s
                design.
              </p>
              <p>
                Start with a sketch, a sample or a model you already have.
                You&apos;ll leave with what a factory needs to give you a
                price: a 3D model, dimensioned drawings and a parts list.
              </p>
              <p>
                The timeline below follows a product from first sketch to
                production and names the service that covers each stage.
              </p>
            </div>
            <ul
              aria-label="File formats delivered"
              className="mt-6 flex flex-wrap gap-2"
            >
              {formats.map((format) => (
                <li key={format} className="chip">
                  {format}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link href="/contact" className="btn-inverse">
                Send your brief
              </Link>
              <Link href="#timeline" className="link-inverse inline-block py-3">
                See the eight stages
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <IntroFigure />
          </div>
        </div>
      </section>

      {/* 05–12 · Product development timeline */}
      <DesignFlow stages={stages} />

      {/* 13 · Services, in timeline order */}
      <section id="services" className={`${frame} max-w-7xl lg:py-8`}>
        <Eyebrow>05 · Services</Eyebrow>
        <h2 className="mb-8 text-title font-light">3D CAD design services</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stages.map((stage) => (
            <li key={stage.number}>
              <ServiceCard
                title={stage.card.title}
                description={stage.card.description}
                href={stage.href}
                icon={stage.icon}
                number={stage.number}
                label={stage.label}
                chips={stage.chips}
              />
            </li>
          ))}
        </ul>
        <div className="pt-12 text-center lg:pt-8">
          <Link href="/contact" className="btn-inverse">
            Send your brief
          </Link>
        </div>
      </section>
    </main>
  );
}
