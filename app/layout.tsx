import Script from "next/script";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-7VKQ5E80ET";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/lib/auth-context";
import DPDPBanner from "@/app/components/DPDPBanner";
import { NavigationLoader } from "@/app/components/NavigationLoader";
import { FullScreenLoader } from "@/app/components/FullScreenLoader";
import { ServiceWorkerRegister } from "@/app/components/ServiceWorkerRegister";
import { FocusTimerProvider } from "@/app/components/FocusTimer";
import "katex/dist/katex.min.css";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAFA" },
    { media: "(prefers-color-scheme: dark)", color: "#111315" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://crazy-learners.pages.dev"),  verification: { google: "ooO1mCApKu4F9H6XqTzv1oGGV_ffKrsGvhd2Cv6o8bg" },
  title: {
    default: "CrazyLearners — Free JEE, NEET & Class 9–12 Study Command Center",
    template: "%s — CrazyLearners",
  },
  description:
    "CrazyLearners provides free JEE Main, JEE Advanced, NEET UG, and Class 9–12 study resources including NCERT textbooks, PYQs, NTA-style CBT mock tests, study planner, and exam updates.",
  keywords: [
    "JEE Main 2027", "NEET 2027", "free JEE preparation", "free NEET study material",
    "NCERT books PDF", "JEE Main PYQ", "NEET PYQ", "CBT mock test JEE",
    "JEE Main chapter weightage", "CrazyLearners",
  ],
  authors: [{ name: "Sachin Kumar — CrazyLearners", url: "https://crazy-learners.pages.dev" }],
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
    url: "https://crazy-learners.pages.dev",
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
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${jakarta.variable} h-full`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${GA_ID}');`}
        </Script>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(sessionStorage.getItem('cl-splash-shown')==='1')document.documentElement.classList.add('cl-splash-seen')}catch(e){}",
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var A=['bis_skin_checked','bis_register'];function s(n){if(n.nodeType===1){for(var i=0;i<A.length;i++)n.removeAttribute(A[i]);}if(n.querySelectorAll){var e=n.querySelectorAll('[bis_skin_checked],[bis_register]');for(var j=0;j<e.length;j++)for(var k=0;k<A.length;k++)e[j].removeAttribute(A[k]);}}s(document);new MutationObserver(function(m){for(var i=0;i<m.length;i++){var x=m[i];if(x.type==='attributes'){x.target.removeAttribute(x.attributeName);}else{for(var j=0;j<x.addedNodes.length;j++)s(x.addedNodes[j]);}}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:A});}catch(e){}})();",
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          storageKey="cl-theme"
        >
          <FocusTimerProvider>
          <AuthProvider>
            <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-white focus:text-black">Skip to content</a>
            <FullScreenLoader />
            <ServiceWorkerRegister />
            <NavigationLoader />
            <div id="main-content" tabIndex={-1}>
              {children}
            </div>
            <DPDPBanner />
          </AuthProvider>
          </FocusTimerProvider>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "EducationalOrganization",
                "name": "CrazyLearners",
                "url": "https://crazy-learners.pages.dev",
                "description": "Free JEE, NEET, and Class 9-12 preparation platform including PYQs, NCERT books, CBT simulator, and curated study resources.",
                "logo": "https://crazy-learners.pages.dev/logo.png",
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
