import { useState } from "react";
import { EllipsisVerticalIcon, ListTreeIcon, MaximizeIcon } from "lucide-react";
import { Modal, CloseButton } from "@/components/domain";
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
  const closeEnlargedView = () => setResultsEnlarged(false);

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

      <Modal.Core
        accessibleTitle="Calculation results"
        active={resultsEnlarged}
        className={[Modal.LARGE_HEIGHT_CLS, "p-4 pt-2 rounded-lg  bg-secondary"]}
        onClose={closeEnlargedView}
      >
        <CloseButton className={Modal.CLOSE_BTN_CLS} boneOnly onClick={closeEnlargedView} />
        {props.calcResultRender}
      </Modal.Core>
    </div>
  );
}
