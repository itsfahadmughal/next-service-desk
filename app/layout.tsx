import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Service Desk | Ticket workspace",
  description: "An illustrative Next.js service desk with synthetic tickets.",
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
