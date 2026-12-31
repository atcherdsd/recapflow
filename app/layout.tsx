import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "RecapFlow — ИИ-резюме встреч и список задач",
  description:
    "Превращает текстовые расшифровки встреч в краткое резюме и структурированный список задач без выдуманных сроков и ответственных.",
  openGraph: {
    title: "RecapFlow — ИИ-резюме встреч и список задач",
    description:
      "Краткое резюме и структурированный список задач по расшифровке встречи без выдуманных ответственных и сроков.",
    type: "website",
    locale: "ru_RU",
    siteName: "RecapFlow",
    images: [
      { url: "/og-image.png", width: 1200, height: 630, alt: "RecapFlow" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RecapFlow — ИИ-резюме встреч и список задач",
    description:
      "Краткое резюме и задачи по расшифровке встречи без галлюцинаций.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru">
      <body className={`${inter.className} antialiased min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
