import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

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
      <body>{children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}