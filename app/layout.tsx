import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif, Lora, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/lib/auth-context";
import DPDPBanner from "@/app/components/DPDPBanner";
import { NavigationLoader } from "@/app/components/NavigationLoader";
import { FullScreenLoader } from "@/app/components/FullScreenLoader";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "katex/dist/katex.min.css";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
  weight: ["400"],
  style: ["normal", "italic"],
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
    { media: "(prefers-color-scheme: dark)",  color: "#0B1120" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://crazylearners.in"),
  title: {
    default: "CrazyLearners — Free JEE, NEET & Class 9–12 Study Command Center",
    template: "%s — CrazyLearners",
  },
  description:
    "CrazyLearners provides free JEE Main, JEE Advanced, NEET UG, and Class 9–12 study resources including NCERT textbooks, PYQs, NTA-style CBT mock tests, study planner, and live exam updates.",
  keywords: [
    "JEE Main 2027", "NEET 2027", "free JEE preparation", "free NEET study material",
    "NCERT books PDF", "JEE Main PYQ", "NEET PYQ", "CBT mock test JEE",
    "JEE Main chapter weightage", "CrazyLearners",
  ],
  authors: [{ name: "Sachin Kumar — CrazyLearners", url: "https://crazylearners.in" }],
  creator: "CrazyLearners",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CrazyLearners",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://crazylearners.in",
    siteName: "CrazyLearners",
    title: "CrazyLearners — Free JEE, NEET & Class 9–12 Study Command Center",
    description: "Free JEE & NEET study resources — NCERT books, PYQs, CBT simulator, study guides, and live NTA notices.",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "CrazyLearners Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "CrazyLearners — Free JEE & NEET Prep",
    description: "Free JEE & NEET study resources — NCERT books, PYQs, CBT simulator, and exam updates.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${jakarta.variable} ${instrument.variable} ${lora.variable} ${jetbrains.variable} h-full`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          storageKey="cl-theme"
        >
          <AuthProvider>
            <FullScreenLoader />
            <NavigationLoader />
            {children}
            <DPDPBanner />
          </AuthProvider>
          <SpeedInsights />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "EducationalOrganization",
                "name": "CrazyLearners",
                "url": "https://crazylearners.in",
                "description": "Free JEE, NEET, and Class 9-12 preparation platform including PYQs, NCERT books, CBT simulator, and curated study resources.",
                "logo": "https://crazylearners.in/logo.png",
                "sameAs": [
                  "https://t.me/xCrazyLearners",
                "https://t.me/RoyalBenchers",
                  "https://youtube.com/@CrazyLearnersofficial",
                ],
              }),
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
