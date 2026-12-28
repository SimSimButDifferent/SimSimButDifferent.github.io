import CookieSettingsButton from "@/components/CookieSettingsButton";

const description =
  "What Dream InReality collects when you visit the site or get in touch, why it is kept, who handles it, and how to see it, delete it or say no to cookies.";

export const metadata = {
  title: "Privacy and Cookies | Dream InReality",
  description,
  openGraph: {
    title: "Privacy and Cookies | Dream InReality",
    description,
    url: "/privacy",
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
  alternates: { canonical: "/privacy" },
};

const EMAIL = "dreaminrealitycad@gmail.com";

function Block({ title, children }) {
  return (
    <section className="space-y-4">
      <h2 className="text-title font-light">{title}</h2>
      {children}
    </section>
  );
}

const list = "list-disc space-y-2 pl-6 marker:text-accent-visual";

export default function Privacy() {
  return (
    <main className="page-dark min-h-screen px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-[70ch] space-y-12">
        <header>
          <p className="eyebrow mb-4">
            <span className="text-accent-visual">Updated 28 December 2026</span>
          </p>
          <h1 className="mb-6 text-title font-light sm:text-display">
            Privacy and <span className="font-semibold text-accent-visual">cookies</span>
          </h1>
          <p>
            Simeon Campbell, trading as Dream InReality, is responsible for the
            information described here. Address: Swan Lane, Sellindge, Ashford,
            Kent, United Kingdom. Email:{" "}
            <a href={`mailto:${EMAIL}`} className="link-inverse">
              {EMAIL}
            </a>
            .
          </p>
        </header>

        <Block title="When you visit the site">
          <p>
            Visitor statistics are off unless you say yes. If you do, Google
            Analytics records which pages are opened, roughly where visitors
            are, what kind of device they use, and clicks on the contact links.
            It is used only to see how the site is used and to improve it, not
            for advertising.
          </p>
          <p>
            It sets two cookies, both starting with <code>_ga</code>, which last
            up to six months. If you say no, neither is set and nothing is sent
            to Google. Your answer is stored in your browser for six months so
            you are not asked on every page.
          </p>
          <p>
            <CookieSettingsButton className="link-inverse min-h-[44px]" />
          </p>
          <p>
            The site is hosted by GitHub, which records technical details such
            as IP addresses to keep its service secure.
          </p>
        </Block>

        <Block title="When you get in touch">
          <p>
            Dream InReality receives what you send: your name, your contact
            details, and any messages, sketches, photos or files. They are used
            to reply, prepare an estimate, do the work and keep business
            records. Your idea is not shared with a factory or anyone else
            unless you agree to it.
          </p>
        </Block>

        <Block title="The legal reasons">
          <ul className={list}>
            <li>Visitor statistics: your consent, which you can withdraw.</li>
            <li>
              Enquiries: a legitimate interest in answering people who get in
              touch.
            </li>
            <li>Client work: needed for the contract with you.</li>
            <li>Invoices and accounts: required by law.</li>
          </ul>
        </Block>

        <Block title="Who else handles it">
          <p>
            Google (email and visitor statistics), WhatsApp if you message
            there, and the online storage used for project files and project
            sheets. Information may be stored or handled outside the UK.
            Nothing is sold.
          </p>
        </Block>

        <Block title="How long it is kept">
          <p>
            Enquiries are kept while there is a realistic chance of working
            together. When a project is finished, client files are archived in case you need them again, unless you ask for them to be deleted. Invoices are kept for as long as tax law requires. You can
            ask for your information to be deleted sooner.
          </p>
        </Block>

        <Block title="Your rights">
          <p>
            You can ask to see the information held about you, correct it,
            delete it, move it, limit its use or object to it. Email{" "}
            <a href={`mailto:${EMAIL}`} className="link-inverse">
              {EMAIL}
            </a>
            , and you will have an answer within one month.
          </p>
          <p>
            If you are unhappy with the answer, you can complain to the{" "}
            <a
              href="https://ico.org.uk/make-a-complaint/"
              className="link-inverse"
              target="_blank"
              rel="noopener noreferrer"
            >
              Information Commissioner&apos;s Office
            </a>
            .
          </p>
        </Block>
      </div>
    </main>
  );
}
