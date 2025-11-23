import type { Metadata } from "next";
import { Orbitron } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-orbitron"
});

export const metadata: Metadata = {
  title: "Stark Element Discovery",
  description: "Deep Chromosphere - Monad Explorer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${orbitron.variable} font-orbitron antialiased`}>
        {children}
      </body>
    </html>
  );
}
