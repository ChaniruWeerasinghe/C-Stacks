import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { webTools } from "@/data/projects";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://cstacks.app"),
  alternates: {
    canonical: "https://cstacks.app",
  },
  title: "C-Stacks | Digital Experiences & Web Tools",
  description: "A curated collection of digital experiences, interactive utilities, and premium web interfaces crafted by Chaniru Weerasinghe.",
  keywords: [
    "Chaniru Weerasinghe", 
    "Web Development", 
    "Portfolio", 
    "C-Stacks", 
    "Frontend Developer", 
    "Web Tools", 
    "Digital Experiences",
    "Next.js Portfolio",
    "React Projects"
  ],
  authors: [{ name: "Chaniru Weerasinghe", url: "https://github.com/ChaniruWeerasinghe" }],
  creator: "Chaniru Weerasinghe",
  openGraph: {
    title: "C-Stacks | Digital Experiences & Web Tools",
    description: "A curated collection of digital experiences, interactive utilities, and premium web interfaces.",
    url: "https://cstacks.app",
    siteName: "C-Stacks",
    images: [
      {
        url: "/Social-Preview.png", // Next.js will automatically resolve this to the domain root
        width: 1200,
        height: 630,
        alt: "C-Stacks Social Preview Image",
      },
    ],
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "C-Stacks | Digital Experiences & Web Tools",
    description: "A curated collection of digital experiences, interactive utilities, and premium web interfaces.",
    images: ["/Social-Preview.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const allProjects = webTools.filter((tool) => !tool.comingSoon);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://cstacks.app/#organization",
        name: "C-Stacks",
        url: "https://cstacks.app",
        email: "hello@cstacks.app",
        logo: "https://cstacks.app/Social-Preview.png",
        founder: {
          "@type": "Person",
          name: "Chaniru Weerasinghe",
          url: "https://github.com/ChaniruWeerasinghe",
        },
        sameAs: [
          "https://github.com/ChaniruWeerasinghe",
          "https://github.com/Chanii2024",
          "https://www.linkedin.com/in/chaniru-weerasinghe-36aa2a326/",
        ],
        knowsAbout: [
          "Web Tools",
          "Frontend Development",
          "Privacy-First Utilities",
          "Next.js",
          "React",
        ],
      },
      {
        "@type": "WebSite",
        "@id": "https://cstacks.app/#website",
        url: "https://cstacks.app",
        name: "C-Stacks",
        description:
          "A curated collection of digital experiences, interactive utilities, and premium web interfaces crafted by Chaniru Weerasinghe.",
        publisher: { "@id": "https://cstacks.app/#organization" },
      },
      {
        "@type": "ItemList",
        name: "C-Stacks Web Tools & Projects",
        itemListElement: allProjects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "SoftwareApplication",
            name: project.title,
            description: project.description,
            url: project.link,
            applicationCategory: project.eyebrow,
            operatingSystem: "Web",
          },
        })),
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
