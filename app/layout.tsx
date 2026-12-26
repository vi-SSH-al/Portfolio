import type { Metadata, Viewport } from "next";
import { GoogleTagManager } from "@next/third-parties/google";
import { Albert_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { AssistantProvider } from "@/components/assistant";
import { person } from "@/content/profile";
import { sectionTitles } from "@/lib/knowledge";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const albert = Albert_Sans({ subsets: ["latin"], variable: "--font-albert" });

const description =
  "I build and ship AI systems inside real SaaS products: agents, search and AI workflows, including an agentic AI layer now live with colleges.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Vishal Mourya, software and AI engineer",
  description,
  alternates: { canonical: "/" },
  openGraph: { title: "Vishal Mourya, software and AI engineer", description, url: "/", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#12382f",
};

const gtm = process.env.NEXT_PUBLIC_GTM;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={albert.variable}>
      <body>
        <AssistantProvider titles={sectionTitles} email={person.email}>
          <a className="skip" href="#experience">Skip to content</a>
          {children}
        </AssistantProvider>
      </body>
      {gtm && <GoogleTagManager gtmId={gtm} />}
    </html>
  );
}
