import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-everpine-serif",
});

export const metadata: Metadata = {
  title: "Everpine | Send a Wrapped 3D Holiday Gift — by C-Stacks",
  description:
    "Plant your interactive 3D winter tree, share your link worldwide, and collect wrapped holiday gifts that unlock on December 25.",
  openGraph: {
    title: "Send a wrapped gift to my Everpine tree",
    description:
      "Write a secret holiday card, wrap a custom 3D gift box, and seal it until December 25. Built by C-Stacks.",
    url: "https://cstacks.app/tree",
    siteName: "Everpine by C-Stacks",
    images: [
      {
        url: "https://cstacks.app/tree-preview.jpg",
        width: 1200,
        height: 630,
        alt: "Everpine — Send a wrapped 3D holiday gift",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Send a wrapped gift to my Everpine tree",
    description:
      "Write a secret holiday card, wrap a custom 3D gift box, and seal it until December 25.",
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
