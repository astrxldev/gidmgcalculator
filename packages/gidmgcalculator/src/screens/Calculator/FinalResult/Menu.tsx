import { useState } from "react";
import { EllipsisVerticalIcon, ListTreeIcon, MaximizeIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { updateUI } from "@Store/ui";

export function Menu(props: { calcResultRender: React.ReactNode }) {
  const [resultsEnlarged, setResultsEnlarged] = useState(false);

  return (
    <div className="absolute top-2 right-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Result actions">
            <EllipsisVerticalIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => updateUI({ trackerState: "open" })}>
            <ListTreeIcon />
            Tracker
          </DropdownMenuItem>
          <DropdownMenuItem className="hidden xm:flex" onSelect={() => setResultsEnlarged(true)}>
            <MaximizeIcon />
            Expand
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={resultsEnlarged} onOpenChange={setResultsEnlarged}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Calculation results</DialogTitle>
          </DialogHeader>
          <div className="min-w-0 max-h-[calc(100dvh-7rem)] overflow-auto">
            {props.calcResultRender}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
