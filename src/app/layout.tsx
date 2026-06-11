import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Galpão Fit — Nunca mais descubra tarde demais",
  description:
    "Veja antecipadamente o que seus amigos pretendem vestir nos dias presenciais. Evite combinações parecidas e planeje seu visual.",
  keywords: ["outfit", "planejamento", "visual", "amigos", "presencial"],
  openGraph: {
    title: "Galpão Fit",
    description: "Veja antecipadamente o que seus amigos pretendem vestir nos dias presenciais.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-deep-black text-ice-white">
        <TooltipProvider>
          {children}
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#141416',
                border: '1px solid rgba(255,255,255,0.06)',
                color: '#F5F5F7',
              },
            }}
          />
        </TooltipProvider>
      </body>
    </html>
  );
}
