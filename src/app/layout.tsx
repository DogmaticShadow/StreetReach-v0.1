import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StreetReach",
  description: "Secure hotspot logging and visualization tool",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-navy text-white">
        {children}
      </body>
    </html>
  );
}