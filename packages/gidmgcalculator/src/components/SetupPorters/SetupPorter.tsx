import { Textarea as UiTextarea } from "@/components/ui/textarea";
import type { ComponentProps, ReactNode } from "react";
import { clsx, cn } from "@/components/domain";

export type SetupPorterProps = {
  message?: {
    text: string;
    type: "success" | "error";
  };
  note?: ReactNode;
  textareaProps: ComponentProps<"textarea">;
  actions?: ReactNode;
};

export function SetupPorter({ message, note, textareaProps, actions }: SetupPorterProps) {
  return (
    <div>
      {note != null && <div className="mb-2 text-sm">{note}</div>}

      <div className="flex flex-col">
        <UiTextarea
          rows={12}
          {...textareaProps}
          className={cn(
            "w-full resize-none",
            textareaProps.className,
          )}
        />

        {message !== undefined && (
          <p
            className={clsx("mt-2 text-center", {
              "text-bonus": message.type === "success",
              "text-destructive": message.type === "error",
            })}
          >
            {message.text}
          </p>
        )}
      </div>

      {actions != null && <div className="mt-4 flex gap-3 justify-end">{actions}</div>}
    </div>
  );
}
