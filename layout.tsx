import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lemito-Market-AI",
  description: "One account. Multiple AI models. One credit wallet."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}