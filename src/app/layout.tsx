import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudySpark AI | Your Personal Study Workspace",
  description:
    "Understand better, practice smarter and remember what you learn with StudySpark AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}