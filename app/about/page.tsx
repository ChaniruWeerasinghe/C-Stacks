import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FeedbackModal from "@/components/FeedbackModal";

export const metadata: Metadata = {
  title: "About C-Stacks | Built by Chaniru Weerasinghe",
  description:
    "Learn about C-Stacks—a privacy-first hub of web tools and desktop utilities built by Chaniru Weerasinghe.",
  alternates: {
    canonical: "https://cstacks.app/about",
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-transparent text-white selection:bg-white/20 flex flex-col">
      <div className="pt-4 sm:pt-8">
        <Header />
      </div>

      <section className="flex-1 max-w-7xl mx-auto px-6 py-8 sm:py-12 w-full">
        <div className="mb-10">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium tracking-wide text-gray-200 mb-4">
            About
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
            Built for Speed, Privacy &amp; Simplicity.
          </h2>
          <p className="text-gray-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            C-Stacks is a central hub for web tools and desktop utilities crafted by{" "}
            <span className="text-white font-semibold">Chaniru Weerasinghe</span>.
            The goal is simple: build focused, fast software that respects your
            data—running locally in your browser or on your machine whenever possible.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/10 p-6">
            <h3 className="text-base font-semibold text-white mb-2">
              Privacy-First by Design
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Tools like DownTown, MonoEdits, and Resonance process your videos,
              PDFs, and audio locally—without uploading your files to third-party servers.
            </p>
          </div>

          <div className="rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/10 p-6">
            <h3 className="text-base font-semibold text-white mb-2">
              Zero Bloat
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              No cluttered dashboards or unnecessary sign-up walls. Open a tool,
              get your work done, and move on.
            </p>
          </div>

          <div className="rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/10 p-6">
            <h3 className="text-base font-semibold text-white mb-2">
              Continuously Evolving
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              We have tons of upcoming tools in the pipeline under{" "}
              <span className="text-gray-200">cstacks.app</span>—including
              utilities for everyday tasks you might not even expect a single hub
              to cover—all tested carefully before going live.
            </p>
          </div>
        </div>

        {/* Founder's Note */}
        <div className="rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/10 p-6 sm:p-8 mb-12">
          <span className="inline-block text-xs font-mono uppercase tracking-wider text-gray-400 mb-2">
            Founder&apos;s Note
          </span>
          <h3 className="text-lg sm:text-xl font-semibold text-white mb-4">
            Why I Started Building C-Stacks
          </h3>
          <div className="space-y-3 text-sm sm:text-base text-gray-300 leading-relaxed">
            <p>
              Every time I searched online for a simple utility—whether it was downloading
              a video in 1080p or 4K without losing audio, resizing and compressing images
              with exact options, or converting media—I kept running into frustrating
              limitations, artificial caps, or paywalls.
            </p>
            <p>
              So I started building my own tools to get things done properly, and shared
              them with friends. Now, I&apos;m opening them up on{" "}
              <span className="text-white font-medium">cstacks.app</span> so anyone around
              the world can use them without the usual headaches.
            </p>
            <p>
              I&apos;m not locking these behind subscriptions—even when top-tier tools
              eventually introduce optional plans, there will always be a generous free
              daily quota. I know how frustrating it is to hit a wall when you just want
              to get work done, and I want C-Stacks to be the place you can always rely on.
            </p>
          </div>
          <p className="mt-4 text-xs text-gray-400 font-medium">
            — Chaniru Weerasinghe
          </p>
        </div>

        {/* Contact & Feedback */}
        <div className="rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/10 p-6 sm:p-8 mb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h3 className="text-base sm:text-lg font-semibold text-white mb-1">
              Need a Specific Tool or Have Feedback?
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Our team is always available for your needs, backed by years of
              experience building practical tools. Reach out anytime—C-Stacks is
              shaped by real user requests.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="mailto:hello@cstacks.app"
              className="px-4 py-2 rounded-full bg-white text-neutral-900 text-xs sm:text-sm font-semibold hover:bg-gray-200 transition-colors"
            >
              Email Us
            </a>
            <a
              href="https://wa.me/94705168748?text=Hi%20C-Stacks%2C%20I%20have%20a%20question%20or%20tool%20request."
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-white text-xs sm:text-sm font-medium hover:bg-white/15 transition-colors"
            >
              WhatsApp (Text Only)
            </a>
            <FeedbackModal />
          </div>
        </div>

        <div className="rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/10 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-white mb-1">
              Want to try the tools?
            </h3>
            <p className="text-sm text-gray-400">
              All live tools are currently free to use during our launch period.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/for-you"
              className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-white text-sm font-medium hover:bg-white/15 transition-colors"
            >
              Free Access
            </Link>
            <Link
              href="/"
              className="px-5 py-2 rounded-full bg-white text-neutral-900 text-sm font-semibold hover:bg-gray-200 transition-colors"
            >
              Browse Tools
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
