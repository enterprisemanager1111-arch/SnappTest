import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "For Founders - Hire Professional Testers",
  description: "Get your apps, websites, and digital products tested by verified professionals. Comprehensive testing services including usability testing, bug detection, and detailed feedback reports.",
  keywords: ["hire testers", "app testing services", "website testing", "QA services", "bug testing", "usability testing", "professional testers"],
  openGraph: {
    title: "For Founders - Hire Professional Testers | SnappTest",
    description: "Get your apps, websites, and digital products tested by verified professionals. Comprehensive testing services including usability testing, bug detection, and detailed feedback reports.",
    url: "/for-founders",
    images: [
      {
        url: "/logo-with-text.png",
        width: 1200,
        height: 630,
        alt: "SnappTest - For Founders"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "For Founders - Hire Professional Testers | SnappTest",
    description: "Get your apps, websites, and digital products tested by verified professionals. Comprehensive testing services including usability testing, bug detection, and detailed feedback reports.",
    images: ["/logo-with-text.png"]
  }
};

export default function ForFoundersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
