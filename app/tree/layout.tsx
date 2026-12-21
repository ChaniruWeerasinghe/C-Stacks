import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-everpine-serif",
});

export const metadata: Metadata = {
  title: "Everpine | Leave a gift under my tree — by C-Stacks",
  description:
    "Write a note, wrap your box, and seal it until December 25. Plant yours too on Everpine.",
  openGraph: {
    title: "Leave a gift under my tree",
    description:
      "Write a note, wrap your box, and seal it until December 25. Plant yours too on Everpine",
    url: "https://cstacks.app/tree",
    siteName: "Everpine by C-Stacks",
    images: [
      {
        url: "https://cstacks.app/tree-preview.jpg",
        width: 1200,
        height: 630,
        alt: "Everpine — Leave a gift under my tree",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Leave a gift under my tree",
    description:
      "Write a note, wrap your box, and seal it until December 25. Plant yours too on Everpine",
    images: ["https://cstacks.app/tree-preview.jpg"],
  },
};

export default function TreeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${cormorant.variable} min-h-screen w-full [&_.font-serif]:font-[family-name:var(--font-everpine-serif)]`}
    >
      {children}
    </div>
  );
}
