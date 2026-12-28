import { clsx, type ClassValue } from "@/components/domain";
import { Button } from "@/components/ui/button";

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
    <div className={clsx("flex flex-col gap-2", props.className)}>
      <div className="flex min-h-7 items-center justify-between gap-2">
        <div className="font-medium">{props.title}</div>
        {!props.clearAllDisabled && props.onClearAll && (
          <Button
            variant="ghost"
            size="sm"
            aria-label={typeof props.title === "string" ? `Clear ${props.title}` : undefined}
            onClick={props.onClearAll}
          >
            Clear
          </Button>
        )}
      </div>

      {message?.value ? (
        <div className={clsx("text-sm", messageClsByType[message.type])}>{message.value}</div>
      ) : null}
      {props.children}
    </div>
  );
}
