import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { QueryProvider } from "@/components/ui/query-provider";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "RailAI Tracker – Smart Indian Railways PNR Monitoring",
  description:
    "AI-powered PNR tracking platform. Get instant SMS, Email & WhatsApp alerts on ticket confirmation. Predict your PNR confirmation chances with 95%+ accuracy.",
  keywords: ["PNR tracker", "Indian Railways", "train status", "PNR status", "IRCTC", "ticket confirmation"],
  authors: [{ name: "RailAI Tracker" }],
  openGraph: {
    title: "RailAI Tracker – Smart Indian Railways PNR Monitoring",
    description: "AI-powered PNR tracking with real-time notifications",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <QueryProvider>
            {children}
            <Toaster richColors position="top-right" />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
