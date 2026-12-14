import { useState, type ReactElement } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type Props = {
  children: ReactElement;
  title: string;
  description: string;
  action: string;
  initialName?: string;
  destructive?: boolean;
  exists?: (name: string) => boolean;
  onConfirm: (name: string) => void;
};

export function CalculatorDialog({
  children,
  title,
  description,
  action,
  initialName,
  destructive,
  exists,
  onConfirm,
}: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [replace, setReplace] = useState(false);
  const trimmed = name.trim();
  const editing = initialName !== undefined && !replace;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setName(initialName ?? "");
          setReplace(false);
        }
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{replace ? "Replace saved calculator?" : title}</DialogTitle>
          <DialogDescription className="break-words">
            {replace ? (
              <>
                Saving will overwrite the copy of <strong>{trimmed}</strong> in My Setups.
              </>
            ) : (
              description
            )}
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (editing && !trimmed) return;
            if (!replace && exists?.(trimmed)) {
              setReplace(true);
              return;
            }
            onConfirm(trimmed);
            setOpen(false);
          }}
        >
          {editing && (
            <label className="grid gap-2 text-sm font-medium">
              Calculator name
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
                required
              />
            </label>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={editing && !trimmed}
              variant={destructive || replace ? "destructive" : "default"}
            >
              {replace ? "Replace" : action}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
