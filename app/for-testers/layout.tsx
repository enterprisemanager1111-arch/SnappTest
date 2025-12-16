import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "For Testers - Earn Money Testing Apps & Websites",
  description: "Join SnappTest and earn money by testing apps, websites, and digital products. Work flexibly on your schedule, get paid for quality feedback, and join a community of professional testers.",
  keywords: ["become a tester", "earn money testing", "paid testing jobs", "remote testing work", "bug bounty", "usability testing jobs", "QA tester jobs"],
  openGraph: {
    title: "For Testers - Earn Money Testing Apps & Websites | SnappTest",
    description: "Join SnappTest and earn money by testing apps, websites, and digital products. Work flexibly on your schedule, get paid for quality feedback, and join a community of professional testers.",
    url: "/for-testers",
    images: [
      {
        url: "/logo-with-text.png",
        width: 1200,
        height: 630,
        alt: "SnappTest - For Testers"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "For Testers - Earn Money Testing Apps & Websites | SnappTest",
    description: "Join SnappTest and earn money by testing apps, websites, and digital products. Work flexibly on your schedule, get paid for quality feedback, and join a community of professional testers.",
    images: ["/logo-with-text.png"]
  }
};

export default function ForTestersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
