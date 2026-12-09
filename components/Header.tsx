"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SocialLinks from "./SocialLinks";

const NAV_ITEMS = [
  { label: "Tools", href: "/" },
  { label: "For You", href: "/for-you" },
  { label: "About", href: "/about" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="relative w-full mx-auto flex flex-col items-center justify-center px-4 sm:px-8 z-20 shrink-0 pb-6">
      {/* Desktop gradient */}
      <div className="hidden sm:block absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none" />

      {/* Left: Navigation Links (Desktop) */}
      <nav
        aria-label="Primary Navigation"
        className="mt-2 sm:mt-0 sm:absolute sm:left-4 md:left-8 sm:top-0 z-20 flex items-center gap-1 order-2 sm:order-none bg-[#91A6AE]/90 backdrop-blur-md border border-white/30 rounded-full p-1 shadow-lg"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-900/80 hover:text-neutral-900 hover:bg-white/35"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Center: Logo & Description */}
      <div className="flex flex-col items-center text-center z-10 mt-2 sm:mt-0 order-1 sm:order-none">
        <Link href="/" className="group">
          <h1 className="text-4xl sm:text-4xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/80 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] sm:drop-shadow-lg leading-none">
            C-Stacks
          </h1>
        </Link>
        <p className="mt-3 sm:mt-2 text-sm text-gray-200 sm:text-gray-300 max-w-sm sm:max-w-md font-medium tracking-wide drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] sm:drop-shadow-none">
          A curated collection of digital experiences, interactive utilities, and premium interfaces.
        </p>
      </div>

      {/* Right: Status Pill + Social Links */}
      <div className="mt-4 sm:mt-0 sm:absolute sm:right-4 md:right-8 sm:top-[-4px] z-20 order-3 sm:order-none flex items-center gap-3">
        <Link
          href="/for-you"
          className="hidden md:inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-gray-300 hover:text-white hover:bg-white/10 hover:border-white/30 text-xs font-medium tracking-wide transition-all duration-200"
        >
          Free Access
        </Link>
        <SocialLinks compact />
      </div>
    </header>
  );
}
