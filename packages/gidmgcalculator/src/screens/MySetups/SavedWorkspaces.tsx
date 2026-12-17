import { CalculatorDialog } from "../components/CalculatorDialog";
import { CalculatorIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteWorkspace, openWorkspace, renameWorkspace, useSavedWorkspaces } from "@Store/calculator/autosave";

export function SavedWorkspaces() {
  const items = useSavedWorkspaces((state) => state.items);
  if (!items.length) return null;
  return (
    <section className="max-h-48 shrink-0 overflow-auto rounded-lg border p-3">
      <h2 className="text-sm font-semibold">Saved calculators</h2>
      {items.map((item) => (
        <div key={item.name} className="flex flex-wrap items-center gap-2 py-1">
          <CalculatorIcon aria-hidden="true" className="size-4 shrink-0" />
          <span className="min-w-24 flex-1 truncate" title={item.name}>
            {item.name}
          </span>
          <span className="text-xs text-muted-foreground">
            {item.calculators.length} {item.calculators.length === 1 ? "calculator" : "calculators"}
          </span>
          <CalculatorDialog
            title="Open saved calculator?"
            action="Open"
            description={`Opening “${item.name}” replaces your current calculators, settings and spreadsheet. Unsaved changes will be lost.`}
            onConfirm={() => openWorkspace(item)}
          >
            <Button size="sm">Open</Button>
          </CalculatorDialog>
          <CalculatorDialog
            title="Rename saved calculator"
            description="Choose a new name for this saved calculator in My Setups."
            initialName={item.name}
            action="Rename"
            onConfirm={(name) => renameWorkspace(item, name)}
          >
            <Button size="sm" variant="outline">
              <PencilIcon aria-hidden="true" data-icon="inline-start" />
              Rename
            </Button>
          </CalculatorDialog>
          <CalculatorDialog
            title="Delete saved calculator?"
            action="Delete"
            destructive
            description={`This permanently deletes “${item.name}” from My Setups.`}
            onConfirm={() => deleteWorkspace(item)}
          >
            <Button size="sm" variant="ghost">
              <Trash2Icon aria-hidden="true" data-icon="inline-start" />
              Delete
            </Button>
          </CalculatorDialog>
        </div>
      ))}
    </section>
  );
}
