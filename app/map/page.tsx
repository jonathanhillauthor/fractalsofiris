import { FractalsMapMount } from "@/components/map/FractalsMapMount";
import { Page } from "@/components/site/page";
import { MAP_PAGE } from "@/content/map";
import { SAMPLE_PLANETS } from "@/lib/map/sample-planets";

export const metadata = { title: MAP_PAGE.title, description: MAP_PAGE.description };

// The Fractals Map: the orbital map of the (fictional) Fractals of Iris
// worlds, embedded from the fractal-orbital site by FractalsMapMount
// (see docs/fractals-map-integration.md).
export default function MapPage() {
  return (
    <Page title={MAP_PAGE.title} description={MAP_PAGE.description} width="lg">
      <FractalsMapMount planets={SAMPLE_PLANETS} />
    </Page>
  );
}
