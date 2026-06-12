import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { DemoBanner } from "@/components/shell/demo-banner";
import { HydrationGate } from "@/components/shell/hydration-gate";
import { AppEffects } from "@/components/shell/app-effects";
import { CommandPalette } from "@/components/shell/command-palette";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "Model Forge — Private AI Model Bench",
  description:
    "Compare, test, score and govern AI models. Private evaluation platform."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg-base text-text-primary antialiased">
        <StoreProvider>
          <ToastProvider>
          <AppEffects />
          <CommandPalette />
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <Topbar />
              <DemoBanner />
              <main className="relative flex-1 overflow-x-hidden">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-hero-radial opacity-90" />
                <div className="relative px-5 py-6 md:px-7">
                  <HydrationGate>{children}</HydrationGate>
                </div>
              </main>
            </div>
          </div>
          </ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
