import type { Metadata, Viewport } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import "./globals.css";
const sans = DM_Sans({ subsets: ["latin"], variable: "--sans" });
const serif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--serif",
});
export const metadata: Metadata = {
  title: "Sabyasachi Mondal — The Road Home",
  description:
    "Explore the portfolio of Sabyasachi Mondal through a village inspired by Mallarpur, Birbhum, West Bengal.",
};
export const viewport: Viewport = {
  themeColor: "#BBD9E5",
  colorScheme: "light",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`bg-background ${sans.variable} ${serif.variable}`}
    >
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
