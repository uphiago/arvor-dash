import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppFooter } from "../components/AppFooter";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Arvorin Leads",
  description: "Dashboard de atendimento WhatsApp",
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-dvh bg-slate-950 text-slate-100`}
        style={{ backgroundColor: "#020617" }}
      >
        <div className="h-dvh flex flex-col overflow-hidden">
          <main className="h-[calc(100dvh-3rem)] min-h-0 overflow-hidden">{children}</main>
          <AppFooter />
        </div>
      </body>
    </html>
  );
}
