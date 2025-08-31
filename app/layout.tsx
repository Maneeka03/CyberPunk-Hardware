import type React from "react";
import "./globals.css";

import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { DeviceProvider } from "@/components/context/device-context";

export const metadata: Metadata = {
  title: "Futuristic Dashboard",
  description: "Smart home automation dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <DeviceProvider>
            <main className="p-4">{children}</main>
          </DeviceProvider>
        </ThemeProvider>
      </body>
    </html>
  )

}
