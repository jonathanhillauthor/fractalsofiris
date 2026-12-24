import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { AdminHeader } from "@/components/admin/admin-header";
import { LoadingCards } from "@/components/site/loading";
import { SetupNeeded } from "@/components/site/setup-needed";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/text-field";
import { WorldSymbol } from "@/components/world/WorldSymbol";
import { loadOrNull } from "@/lib/data/errors";
import { getWorlds } from "@/lib/data/library";
import { updateWorld } from "./actions";
import { ColorField } from "./color-field";
import { SymbolPicker } from "./symbol-picker";

export const metadata = { title: "Worlds" };

async function WorldList() {
  const worlds = await loadOrNull(getWorlds);
  if (!worlds) return <SetupNeeded />;
  return (
    <ul className="grid gap-4 lg:grid-cols-2">
      {worlds.map((world) => (
        <li key={world.id}>
          <Card className="p-5">
            <div className="mb-4 flex items-center gap-3">
              <WorldSymbol symbol={world.symbol} height={56} name={world.name} decorative color={world.color} />
              <h2 className="type-title-large">
                {world.position}. {world.name}
              </h2>
            </div>
            <ActionForm action={updateWorld} submitLabel="Save world" variant="tonal">
              <input type="hidden" name="id" value={world.id} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField id={`name-${world.id}`} name="name" label="Name" defaultValue={world.name} maxLength={60} required />
                <TextField
                  id={`slug-${world.id}`}
                  name="slug"
                  label="Web address"
                  defaultValue={world.slug}
                  supportingText={`/library/${world.slug}`}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  required
                />
                <ColorField id={`color-${world.id}`} defaultValue={world.color} />
                <SymbolPicker
                  id={`symbol-${world.id}`}
                  defaultValue={world.symbol}
                  worldName={world.name}
                  color={world.color}
                />
              </div>
              <TextField
                id={`description-${world.id}`}
                name="description"
                label="Description (optional)"
                supportingText="Shown when someone opens this world. Up to 500 characters."
                defaultValue={world.description ?? ""}
                multiline
                rows={4}
                maxLength={500}
              />
            </ActionForm>
          </Card>
        </li>
      ))}
    </ul>
  );
}

export default function AdminWorldsPage() {
  return (
    <>
      <AdminHeader
        title="Worlds"
        description="Names, colours and symbols for the twelve worlds. Changing a web address breaks old links to it."
      />
      <Suspense fallback={<LoadingCards count={4} />}>
        <WorldList />
      </Suspense>
    </>
  );
}
