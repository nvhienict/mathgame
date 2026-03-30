import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Math Game MVP",
  description: "A real-time classroom math quiz game for Grades 1-5."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-[family-name:var(--font-body)]">{children}</body>
    </html>
  );
}
