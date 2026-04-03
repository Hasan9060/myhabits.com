import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Script from "next/script";

const inter = Inter({
  subsets: ["latin"],
  variable: '--font-sans',
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: '--font-serif'
});

export const metadata: Metadata = {
  title: "Meri Zindagi - Stay Organized",
  description: "A beautiful, mobile-first habit tracker to manage your life and stay productive.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Meri Zindagi",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0f0f14",
};

import StarsBackground from "@/components/StarsBackground";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body className={`${inter.variable} ${instrumentSerif.variable} font-sans antialiased bg-[#050505] selection:bg-purple-500/30 overflow-x-hidden transition-colors duration-300`}>
        <ThemeProvider>
          <div className="min-h-screen flex justify-center bg-[#050505] transition-colors duration-300">
            <div className="w-full max-w-[420px] bg-[#09090b] border-x border-white/10 flex flex-col relative text-gray-300 transition-colors duration-300">
              <StarsBackground />
              {children}
            </div>
          </div>
        </ThemeProvider>

        {/* Service Worker Registration */}
        <Script id="service-worker-registration" strategy="afterInteractive">
          {`
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js')
                  .then((registration) => {
                    console.log('[SW] Service Worker registered:', registration.scope);
                  })
                  .catch((error) => {
                    console.log('[SW] Service Worker registration failed:', error);
                  });
              });
            }
          `}
        </Script>
      </body>
    </html>
  );
}
