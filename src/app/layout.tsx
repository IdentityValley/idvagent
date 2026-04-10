import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DRG Digital Trust Evaluator",
  description:
    "Evaluate any organisation's digital trust across 7 publicly observable dimensions using the DRG Assessment Framework v0.9",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
