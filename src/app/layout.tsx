import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { product } from "@config";
import "./globals.css";

const head = localFont({ src: "../fonts/hedvig-letters-serif.woff2", weight: "400", variable: "--head", display: "swap" });
const text = localFont({ src: "../fonts/instrument-sans.woff2", weight: "400 700", variable: "--text", display: "swap" });

export function generateMetadata(): Metadata {
  const description = "For elder law attorneys in Florida and Virginia. Spend down, annuity and trust side by side: the day Medicaid could begin, what is paid first, and the rule behind each step.";
  return {
    metadataBase: new URL(process.env.APP_URL || `http://127.0.0.1:${process.env.PORT || product.port}`),
    title: { default: `${product.name}: Medicaid planning routes, side by side`, template: `%s | ${product.name}` }, description,
    openGraph: { siteName: product.name, type: "website", description, images: [{ url: "/share.png", width: 1200, height: 630, alt: "A year planner with sixty months marked in yellow and two gifts inside them" }] },
    twitter: { card: "summary_large_image" },
  };
}
// The public address is set when the server starts, not when it is built.
export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${head.variable} ${text.variable}`}><body>{children}</body></html>;
}
