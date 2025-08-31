"use client";

import { Header } from "@/components/dashboard/header";
import { Sidebar } from "@/components/dashboard/sidebar";
import PowerProtectionCard from "@/components/energy/power-protection-card";
import SolarGridSplitCard from "@/components/energy/solar-grid-split-card";

export default function IntegrationsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black to-slate-900 text-slate-100">
      <div className="container mx-auto p-4">
        <Header theme="dark" toggleTheme={() => {}} />
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-3 lg:col-span-2">
            <Sidebar temperature={0} securityStatus={0} energyUsage={0} />
          </div>

          <main className="col-span-12 md:col-span-9 lg:col-span-10 grid gap-6">
            <PowerProtectionCard />
            <div className="grid md:grid-cols-2 gap-6">
              <SolarGridSplitCard />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
