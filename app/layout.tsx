import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HNI Finance",
  description: "High Networth Individuals – Financial Control Center",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        style={{
          fontFamily:
            "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Ubuntu",
        }}
        className="antialiased"
      >
        {children}
      </body>
    </html>
  );
}
