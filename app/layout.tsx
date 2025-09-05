import "./globals.css";
import type { Metadata } from "next";
import { Poppins, Exo_2 } from "next/font/google";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { getcategories } from "@/lib/api/categories/route";
import { ToastProvider } from "@/components/toast/ToastProvider";
import ReduxProvider from "@/store/Providers";
import { getSiteSettings } from "@/lib/api/site_settings/route";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const exo2 = Exo_2({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-exo2",
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "Aariyan Tech - Sri Lanka's Premier Electronics Store | Computers, Laptops & Accessories",
  description:
    "Shop the latest electronics, computers, laptops, and tech accessories at Aariyan Tech. Sri Lanka's trusted online electronics store with competitive prices and fast delivery.",
  keywords:
    "electronics Sri Lanka, computers Colombo, laptops online, tech accessories, Aariyan Tech, computer store Sri Lanka, laptop repair, mobile accessories",
  authors: [{ name: "Aariyan Tech Company" }],
  creator: "Aariyan Tech",
  publisher: "Aariyan Tech Company",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_LK",
    url: "https://aariyantech.lk",
    siteName: "Aariyan Tech",
    title: "Aariyan Tech - Sri Lanka's Premier Electronics Store",
    description:
      "Shop the latest electronics, computers, laptops, and tech accessories at competitive prices.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Aariyan Tech - Electronics Store Sri Lanka",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@AariyanTech",
    creator: "@AariyanTech",
    title: "Aariyan Tech - Sri Lanka's Premier Electronics Store",
    description:
      "Shop the latest electronics, computers, laptops, and tech accessories.",
    images: ["/og-image.jpg"],
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await getcategories();
  const site_settings=await getSiteSettings();
  return (
    <html
      lang="en"
      className={`scroll-smooth ${poppins.variable} ${exo2.variable}`}
    >
      <head>
        <link rel="canonical" href="https://aariyantech.lk" />
        <meta name="geo.region" content="LK" />
        <meta name="geo.placename" content="Sri Lanka" />
        <meta name="format-detection" content="telephone=yes" />
      </head>
      <body className="font-body bg-gray-50">
        <ReduxProvider>
          <ToastProvider>
            <Navigation categories={categories} site_settings={site_settings}/>
            <main className="min-h-screen">{children}</main>
            <Footer site_settings={site_settings}/>
          </ToastProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
