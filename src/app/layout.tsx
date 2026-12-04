import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Credora — Credit That Moves You Forward",
  description:
    "A resilient, local-first loan application that never loses your place across devices or offline transitions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-cloud-50 text-charcoal-900 font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
