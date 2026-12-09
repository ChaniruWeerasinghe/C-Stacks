import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms & Conditions | C-Stacks",
  description:
    "Terms and Conditions for using C-Stacks (cstacks.app) and its free web tools and utilities.",
  alternates: {
    canonical: "https://cstacks.app/terms",
  },
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-transparent text-white selection:bg-white/20 flex flex-col">
      <div className="pt-4 sm:pt-8">
        <Header />
      </div>

      <section className="flex-1 max-w-7xl mx-auto px-6 py-8 sm:py-12 w-full">
        <div className="mb-8">
          <span className="inline-block px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-xs font-medium tracking-wide text-white mb-4">
            Legal
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            Terms &amp; Conditions
          </h2>
          <p className="text-xs sm:text-sm text-white/90 font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            Last updated: December 9, 2026
          </p>
        </div>

        <div className="rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/10 p-6 sm:p-8 space-y-6 text-sm sm:text-base text-gray-300 leading-relaxed">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              1. Acceptance of Terms
            </h3>
            <p className="text-gray-400">
              By accessing or using C-Stacks (
              <span className="text-gray-200">cstacks.app</span>) and its
              listed tools, you agree to these Terms &amp; Conditions.
            </p>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              2. Free Access &amp; Future Tiers
            </h3>
            <p className="text-gray-400">
              All currently live tools on C-Stacks are provided free of charge
              during our launch period. If optional paid tiers are introduced in
              the future for advanced or high-volume tools, generous free daily
              quotas will remain available.
            </p>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              3. Acceptable Use
            </h3>
            <p className="text-gray-400">
              You agree to use C-Stacks tools responsibly and in compliance with
              applicable laws. Automated abuse, scraping, or attempts to disrupt
              the service are prohibited.
            </p>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              4. Intellectual Property
            </h3>
            <p className="text-gray-400">
              All C-Stacks branding, interfaces, and original tool designs
              belong to Chaniru Weerasinghe. You retain full ownership of any
              files, media, or content you process using our utilities.
            </p>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              5. Service Availability &amp; Disclaimer
            </h3>
            <p className="text-gray-400">
              All tools are provided &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; without warranties of any kind, express or
              implied. While we strive for high reliability, we are not liable
              for any data loss, downtime, or damages arising from the use of
              our utilities.
            </p>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              6. Changes &amp; Contact
            </h3>
            <p className="text-gray-400">
              Questions about these terms? Reach us at{" "}
              <a
                href="mailto:support@cstacks.app"
                className="text-white underline underline-offset-4 hover:text-gray-200"
              >
                support@cstacks.app
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
