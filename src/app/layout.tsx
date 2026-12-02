import type { Metadata } from "next";
import { JetBrains_Mono, Patrick_Hand, Press_Start_2P } from "next/font/google";
import "./globals.css";

const pressStart = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-press-start",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const patrickHand = Patrick_Hand({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-patrick-hand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GITHUB WRAP // TERMINAL ARCADE",
  description:
    "Your year on GitHub, reimagined as a Pastel Cyber Arcade or Coquette Diary recap.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${pressStart.variable} ${jetbrainsMono.variable} ${patrickHand.variable}`}
    >
      <body className="min-h-screen bg-arcade-bg text-arcade-text font-mono antialiased selection:bg-arcade-green selection:text-arcade-bg">
        {children}
      </body>
    </html>
  );
}
