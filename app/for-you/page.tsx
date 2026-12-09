import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { webTools } from "@/data/projects";

export const metadata: Metadata = {
  title: "For You — Free Access & Early Releases | C-Stacks",
  description:
    "Explore C-Stacks tools free of charge during our launch period. Built for privacy, speed, and everyday productivity.",
  alternates: {
    canonical: "https://cstacks.app/for-you",
  },
};

export default function ForYouPage() {
  const liveCount = webTools.filter((t) => !t.comingSoon).length;
  const upcomingCount = webTools.filter((t) => t.comingSoon).length;

  return (
    <main className="min-h-screen bg-transparent text-white selection:bg-white/20 flex flex-col">
      <div className="pt-4 sm:pt-8">
        <Header />
      </div>

      <section className="flex-1 max-w-7xl mx-auto px-6 py-8 sm:py-12 w-full">
        <div className="mb-10">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium tracking-wide text-gray-200 mb-4">
            Early Access
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
            Free for You, Right Now.
          </h2>
          <p className="text-gray-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            Every tool currently live on C-Stacks is{" "}
            <span className="text-white font-semibold">100% free of charge</span>{" "}
            during our launch period. Try them out, use them in your daily workflow,
            and enjoy zero paywalls while we refine the experience.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
          <div className="rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/10 p-6">
            <h3 className="text-lg font-semibold text-white mb-2">
              {liveCount} Tools Ready Today
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              From local 4K video processing and PDF editing to offline neural
              text-to-speech—everything in the Web Tools section is live and ready to use.
            </p>
          </div>

          <div className="rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/10 p-6">
            <h3 className="text-lg font-semibold text-white mb-2">
              {upcomingCount} More Launching Soon
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              We&apos;re actively optimizing upcoming releases like Morphix and Lumina
              to make sure they meet our speed and privacy standards before opening access.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/10 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">
              Ready to explore?
            </h3>
            <p className="text-sm text-gray-400">
              Jump back to the hub and launch any live tool in one click.
            </p>
          </div>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full bg-white text-neutral-900 text-sm font-semibold hover:bg-gray-200 transition-colors shrink-0"
          >
            Browse Live Tools
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
