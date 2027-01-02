import type { Metadata } from "next";
import "./globals.css";
import OfflineSupport from "./OfflineSupport";
import { LanguageProvider } from "@/lib/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  icons: { apple: "/dawa-192.png" },
  title: "Dawa-AI | AI Medicine & Jan Aushadhi Discovery (UP)",
  description:
    "AI-powered medicine discovery platform for citizens of Uttar Pradesh. Find nearby pharmacy availability, Jan Aushadhi generic alternatives, and UP health schemes.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased overflow-x-hidden">
        <OfflineSupport />
        <LanguageProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
