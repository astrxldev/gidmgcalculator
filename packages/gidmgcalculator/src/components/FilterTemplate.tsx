import { EraserIcon } from "lucide-react";
import { clsx, Button, type ClassValue } from "@/components/domain";

type MessageType = "hint" | "error";

type Message = {
  type: MessageType;
  value: string;
};

const messageClsByType: Record<MessageType, string> = {
  hint: "text-muted-foreground",
  error: "text-destructive",
};

export type FilterTemplateProps = {
  className?: ClassValue;
  title?: React.ReactNode;
  /** Default type 'hint' */
  message?: string | Message;
  clearAllDisabled?: boolean;
  children: React.ReactNode;
  onClearAll?: () => void;
};

export function FilterTemplate(props: FilterTemplateProps) {
  const message =
    typeof props.message === "string"
      ? ({ type: "hint", value: props.message } satisfies Message)
      : props.message;

  return (
    <div className={clsx("flex flex-col gap-4", props.className)}>
      <div className="flex justify-between items-center">
        <div className="whitespace-nowrap">{props.title}</div>
        <Button
          size="small"
          icon={<EraserIcon />}
          disabled={props.clearAllDisabled}
          onClick={props.onClearAll}
        >
          Clear all
        </Button>
      </div>

      {message?.value ? (
        <div className={clsx("text-sm", messageClsByType[message.type])}>{message.value}</div>
      ) : null}
      {props.children}
    </div>
  );
}
