import { FractalsMapMount } from "@/components/map/FractalsMapMount";
import { Page } from "@/components/site/page";
import { MAP_PAGE } from "@/content/map";
import { SAMPLE_PLANETS } from "@/lib/map/sample-planets";

export const metadata = { title: MAP_PAGE.title, description: MAP_PAGE.description };

// The Fractals Map: a placeholder for the future orbital visualiser of the
// (fictional) Fractals of Iris planets. The layout is final; the visualiser
// drops into FractalsMapMount (see docs/fractals-map-integration.md).
export default function MapPage() {
  return (
    <Page title={MAP_PAGE.title} description={MAP_PAGE.description} width="lg">
      <FractalsMapMount
        planets={SAMPLE_PLANETS}
        label={MAP_PAGE.title}
        comingSoon={MAP_PAGE.comingSoon}
        time={{ label: MAP_PAGE.timeLabel, start: MAP_PAGE.timeStart, end: MAP_PAGE.timeEnd, note: MAP_PAGE.sliderNote }}
      />
    </Page>
  );
}
