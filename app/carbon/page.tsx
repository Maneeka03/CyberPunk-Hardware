import CarbonFootprintContent from "@/components/carbon/carbon-footprint-content";
import PageLayout from "@/components/layout/page-layout";

export default function CarbonPage() {
  return (
    <main className="p-4 md:p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <PageLayout>
          <CarbonFootprintContent />
        </PageLayout>
      </div>
    </main>
  );
}
