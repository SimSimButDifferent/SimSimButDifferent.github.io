import "@/styles/globals.css";
import { Poppins } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Analytics from "@/components/Analytics";
import CookieConsent from "@/components/CookieConsent";
import { SITE_URL } from "@/lib/siteUrl.mjs";

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["200", "300", "400", "500", "600", "700", "900"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: "/favicon.ico?v=2" },
      { url: "/favicon-square.svg?v=2", type: "image/svg+xml" },
      { url: "/favicon-192.png?v=2", type: "image/png", sizes: "192x192" },
      { url: "/favicon-512.png?v=2", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/favicon-192.png?v=2", sizes: "192x192" }],
  },
  // Pages without their own twitter block still get the large preview card.
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }) {
  return (
    // Browser extensions (e.g. Stencil-based ones) add attributes such as
    // class="hydrated" to <html> before React loads. This silences that
    // mismatch for <html>'s own attributes only; children are still checked.
    <html lang="en-GB" suppressHydrationWarning>
      <body className={`${poppins.variable} font-sans`}>
        <Navbar />
        {children}
        <Footer />
        <CookieConsent />
        <Analytics />
      </body>
    </html>
  );
}
