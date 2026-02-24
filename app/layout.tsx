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
  title: "Guetro Leads",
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
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-dvh bg-slate-950 text-slate-100`}>
        <div className="min-h-dvh flex flex-col">
          <main className="flex-1 min-h-0">{children}</main>
          <AppFooter />
        </div>
      </body>
    </html>
  );
}
