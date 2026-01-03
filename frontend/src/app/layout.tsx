import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import QueryProvider from "@/providers/QueryProvider";

export const metadata: Metadata = {
  title: "DayFlow - Human-Centered Workforce Intelligence",
  description: "AI-powered workforce intelligence platform that transforms HR from administration to empowerment. Features predictive analytics, behavioral insights, and human-centered design for modern teams.",
  keywords: ["HR", "workforce intelligence", "AI", "analytics", "employee management", "human resources", "predictive analytics"],
  authors: [{ name: "DayFlow Team" }],
  creator: "DayFlow",
  publisher: "DayFlow",
  robots: "index, follow",
  openGraph: {
    title: "DayFlow - Human-Centered Workforce Intelligence",
    description: "Transform your workforce from administration to intelligence with AI-powered insights and human-centered design.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "DayFlow - Human-Centered Workforce Intelligence",
    description: "AI-powered workforce intelligence platform for modern teams",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#6366f1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        <QueryProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
