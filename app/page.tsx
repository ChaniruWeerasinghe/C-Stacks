import React from "react";
import InfiniteCarousel from "@/components/InfiniteCarousel";
import NeonCard from "@/components/NeonCard";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { webTools } from "@/data/projects";

export default function Home() {
  const liveTools = webTools.filter((tool) => !tool.comingSoon);
  const comingSoonTools = webTools.filter((tool) => tool.comingSoon);

  return (
    <main className="bg-transparent text-white selection:bg-white/20">

      {/* Section 1: Header + Web Tools */}
      <section className="sm:min-h-screen flex flex-col pt-4 sm:pt-8 relative z-10 pb-8 sm:pb-0">
        <Header />

        {/* Web Tools Carousel - Vertically Centered */}
        <div className="flex-1 flex flex-col justify-center w-full mt-6 sm:mt-0">
          <div className="max-w-7xl mx-auto px-6 mb-2 sm:mb-4 text-center sm:text-left relative w-full">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white mb-1">
              Web Tools
            </h2>
            <div className="w-12 sm:w-16 h-1 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full mx-auto sm:mx-0" />
          </div>
          <div className="w-full">
            <InfiniteCarousel items={liveTools} />
          </div>
        </div>
      </section>

      {/* Section 2: Launching Soon */}
      {comingSoonTools.length > 0 && (
        <section className="sm:min-h-screen flex flex-col justify-center relative z-10 py-8 sm:py-0">
          <div className="max-w-7xl mx-auto px-6 mb-2 sm:mb-4 text-center sm:text-left w-full">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white mb-1">
              Launching Soon
            </h2>
            <div className="w-12 sm:w-16 h-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full mx-auto sm:mx-0" />
          </div>
          <div className="w-full">
            {comingSoonTools.length >= 3 ? (
              <InfiniteCarousel items={comingSoonTools} />
            ) : (
              <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">
                {comingSoonTools.map((tool) => (
                  <div key={tool.id} className="w-full max-w-[440px]">
                    <NeonCard project={tool} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      <Footer />
    </main>
  );
}
