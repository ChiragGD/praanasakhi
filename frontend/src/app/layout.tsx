import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PraanaSakhi | Your Personal Health Companion",
  description: "An AI-powered personal healthcare companion.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
