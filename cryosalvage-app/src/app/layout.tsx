import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CryoSalvage — One AI Agent. From Cargo Risk to Rescue.",
  description:
    "Autonomous cold-chain intelligence that detects reefer risks, evaluates shelf life, negotiates local recovery, and coordinates dual-approved cargo rescue.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased min-h-screen bg-[#F4F7FA] text-[#081525] overflow-x-hidden selection:bg-[#2563EB]/15 selection:text-[#2563EB]">
        {children}
      </body>
    </html>
  );
}
