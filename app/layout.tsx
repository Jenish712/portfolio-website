import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'Jenish Gajera - Portfolio',
    template: '%s | Jenish Gajera',
  },
  description: 'Personal portfolio showcasing software development projects, skills, and experience.',
  openGraph: {
    title: 'Jenish Gajera - Portfolio',
    description: 'Personal portfolio showcasing software development projects, skills, and experience.',
    url: '/',
    siteName: 'Jenish Gajera Portfolio',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jenish Gajera - Portfolio',
    description: 'Personal portfolio showcasing software development projects, skills, and experience.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} ${jetbrainsMono.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
