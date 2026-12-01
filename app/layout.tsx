import { RootProvider } from "fumadocs-ui/provider/next";
import "./global.css";
import { JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

const aeonik = localFont({
  variable: "--font-aeonik",
  display: "swap",
  src: [
    { path: "./fonts/Aeonik-Air.woff", weight: "100", style: "normal" },
    { path: "./fonts/Aeonik-AirItalic.woff", weight: "100", style: "italic" },
    { path: "./fonts/Aeonik-Thin.woff", weight: "200", style: "normal" },
    { path: "./fonts/Aeonik-ThinItalic.woff", weight: "200", style: "italic" },
    { path: "./fonts/Aeonik-Light.woff", weight: "300", style: "normal" },
    { path: "./fonts/Aeonik-LightItalic.woff", weight: "300", style: "italic" },
    { path: "./fonts/Aeonik-Regular.woff", weight: "400", style: "normal" },
    {
      path: "./fonts/Aeonik-RegularItalic.woff",
      weight: "400",
      style: "italic",
    },
    { path: "./fonts/Aeonik-Medium.woff", weight: "500", style: "normal" },
    {
      path: "./fonts/Aeonik-MediumItalic.woff",
      weight: "500",
      style: "italic",
    },
    { path: "./fonts/Aeonik-Bold.woff", weight: "700", style: "normal" },
    { path: "./fonts/Aeonik-BoldItalic.woff", weight: "700", style: "italic" },
    { path: "./fonts/Aeonik-Black.woff", weight: "900", style: "normal" },
    { path: "./fonts/Aeonik-BlackItalic.woff", weight: "900", style: "italic" },
  ],
});

const rotontoCabin = localFont({
  variable: "--font-rotonto-cabin",
  display: "swap",
  src: [
    { path: "./fonts/RotontoCabin-Light.woff", weight: "300", style: "normal" },
    {
      path: "./fonts/RotontoCabin-LightItalic.woff",
      weight: "300",
      style: "italic",
    },
    {
      path: "./fonts/RotontoCabin-Regular.woff",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/RotontoCabin-RegularItalic.woff",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/RotontoCabin-Medium.woff",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/RotontoCabin-MediumItalic.woff",
      weight: "500",
      style: "italic",
    },
    {
      path: "./fonts/RotontoCabin-Semibold.woff",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/RotontoCabin-SemiboldItalic.woff",
      weight: "600",
      style: "italic",
    },
    { path: "./fonts/RotontoCabin-Bold.woff", weight: "700", style: "normal" },
    {
      path: "./fonts/RotontoCabin-BoldItalic.woff",
      weight: "700",
      style: "italic",
    },
    { path: "./fonts/RotontoCabin-Heavy.woff", weight: "800", style: "normal" },
    {
      path: "./fonts/RotontoCabin-Heavyitalic.woff",
      weight: "800",
      style: "italic",
    },
    { path: "./fonts/RotontoCabin-Black.woff", weight: "900", style: "normal" },
    {
      path: "./fonts/RotontoCabin-BlackItalic.woff",
      weight: "900",
      style: "italic",
    },
  ],
});

const segoe = localFont({
  variable: "--font-segoe",
  display: "swap",
  src: [
    { path: "./fonts/SegoeUI-Regular.woff2", weight: "400", style: "normal" },
    {
      path: "./fonts/SegoeUI-RegularItalic.woff2",
      weight: "400",
      style: "italic",
    },
    { path: "./fonts/SegoeUI-Bold.woff2", weight: "700", style: "normal" },
    {
      path: "./fonts/SegoeUI-BoldItalic.woff2",
      weight: "700",
      style: "italic",
    },
  ],
});

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${aeonik.variable} ${rotontoCabin.variable} ${jetbrainsMono.variable} ${segoe.variable}`}
      suppressHydrationWarning
    >
      <body className="flex flex-col min-h-screen font-sans">
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
}
