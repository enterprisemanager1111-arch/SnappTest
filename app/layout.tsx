import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "SnappTest - Professional Testing Marketplace",
    template: "%s | SnappTest"
  },
  description: "Connect with professional testers for comprehensive quality assurance. Get detailed feedback on your apps, websites, and digital products from verified testers worldwide.",
  keywords: ["testing", "QA", "quality assurance", "bug testing", "usability testing", "app testing", "website testing", "testers marketplace"],
  authors: [{ name: "SnappTest" }],
  creator: "SnappTest",
  publisher: "SnappTest",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "SnappTest - Professional Testing Marketplace",
    description: "Connect with professional testers for comprehensive quality assurance. Get detailed feedback on your apps, websites, and digital products from verified testers worldwide.",
    siteName: "SnappTest",
    images: [
      {
        url: "/logo-with-text.png",
        width: 1200,
        height: 630,
        alt: "SnappTest Logo"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "SnappTest - Professional Testing Marketplace",
    description: "Connect with professional testers for comprehensive quality assurance. Get detailed feedback on your apps, websites, and digital products from verified testers worldwide.",
    images: ["/logo-with-text.png"],
    creator: "@snapptest"
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/logo.png", type: "image/png" }
    ],
    shortcut: "/favicon.ico",
    apple: "/logo.png"
  },
  manifest: "/manifest.json",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  },
  verification: {
    // Add your verification codes here when available
    // google: "google-site-verification-code",
    // yandex: "yandex-verification-code",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('theme') || 'light';
                if (theme === 'dark') {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
