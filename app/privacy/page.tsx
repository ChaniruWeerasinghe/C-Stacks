import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy | C-Stacks",
  description:
    "Privacy Policy for C-Stacks (cstacks.app). Learn how we protect your data with local, privacy-first web tools.",
  alternates: {
    canonical: "https://cstacks.app/privacy",
  },
};

export default function PrivacyPage() {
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
            Privacy Policy
          </h2>
          <p className="text-xs sm:text-sm text-white/90 font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            Last updated: December 9, 2026
          </p>
        </div>

        <div className="rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/10 p-6 sm:p-8 space-y-6 text-sm sm:text-base text-gray-300 leading-relaxed">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              1. Privacy-First Architecture
            </h3>
            <p className="text-gray-400">
              C-Stacks (<span className="text-gray-200">cstacks.app</span>) is
              designed around local processing. Most of our utilities—including
              video processing, PDF editing, and offline text-to-speech—run
              directly in your browser or on your device without uploading your
              files to our servers.
            </p>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              2. Information We Collect
            </h3>
            <p className="text-gray-400">
              The C-Stacks hub is a static directory and does not require an
              account to browse or launch tools. Standard server/CDN logs (such
              as anonymized IP addresses and request timestamps) may be processed
              by Cloudflare to protect the site against abuse and DDoS attacks.
            </p>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              3. Cookies &amp; Local Storage
            </h3>
            <p className="text-gray-400">
              C-Stacks does not use intrusive advertising or cross-site tracking
              cookies. Individual tools may use your browser&apos;s{" "}
              <span className="text-gray-200">localStorage</span> or{" "}
              <span className="text-gray-200">IndexedDB</span> strictly to save
              your preferences or temporary workspace state on your own device.
            </p>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              4. Third-Party Links &amp; Communications
            </h3>
            <p className="text-gray-400">
              Individual tools linked from C-Stacks may be hosted on separate
              subdomains or platforms. When you contact us via email (
              <span className="text-gray-200">hello@cstacks.app</span> or{" "}
              <span className="text-gray-200">support@cstacks.app</span>) or
              WhatsApp, your message and contact details are used solely to
              respond to your inquiry and improve our tools.
            </p>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              5. Data Retention &amp; Your Rights
            </h3>
            <p className="text-gray-400">
              Because we do not require accounts or store your processed files,
              we hold minimal personal data. You may request deletion of any
              support correspondence at any time by emailing us.
            </p>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              6. Changes to This Policy
            </h3>
            <p className="text-gray-400">
              We may update this Privacy Policy as new tools or optional
              features are introduced. Any changes will be reflected on this
              page with an updated revision date.
            </p>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
              7. Contact
            </h3>
            <p className="text-gray-400">
              If you have any privacy questions or requests, email us at{" "}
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
