import { DatabaseZap } from "lucide-react";
import { Card } from "@/components/ui/card";

// Shown instead of a page's content when the database tables for this part of
// the site don't exist yet (supabase/whole-site-v1-all.sql, or for bookmarks
// and My Library supabase/bookmarks-library-map-all.sql, hasn't been run).
export function SetupNeeded({ file = "supabase/whole-site-v1-all.sql" }: { file?: string }) {
  return (
    <Card variant="filled" className="flex flex-col items-start gap-3 p-6">
      <DatabaseZap aria-hidden="true" className="text-secondary" size={28} />
      <h2 className="type-title-large">This part of the site isn&apos;t set up yet</h2>
      <p className="type-body-medium text-on-surface-variant">
        The database tables it needs haven&apos;t been created. The site owner needs to run{" "}
        <code className="rounded-xs bg-surface-container-high px-1">{file}</code> in the
        Supabase SQL editor (see the setup steps in the reports in docs/reports).
      </p>
    </Card>
  );
}
