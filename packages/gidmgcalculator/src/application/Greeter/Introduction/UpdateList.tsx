import type { AppUpdate } from "@/services/app-data";
import domPurify from "dompurify";

type UpdateListProps = {
  className?: string;
  updates: AppUpdate[];
};

export const UpdateList = ({ className, updates }: UpdateListProps) => {
  return (
    <div className={className}>
      {updates.map(({ date, patch, content }, i) => (
        <div key={i}>
          <p>
            <span className="text-foreground font-semibold">v{patch}</span>{" "}
            <span className="text-muted-foreground">| {date}</span>
          </p>
          <ul className="mt-1 flex flex-col gap-1">
            {content.map((line, j) => (
              <li key={j} dangerouslySetInnerHTML={{ __html: `- ${parseContent(line)}` }} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

const typeToCls: Record<string, string> = {
  e: "text-primary",
  u: "text-bonus",
  f: "text-destructive",
};

function parseContent(content: string) {
  return domPurify.sanitize(content).replace(/\{.+?\}#\[\w*\]/g, (match) => {
    const [bodyPart, typePart = ""] = match.split("#");
    const body = bodyPart.slice(1, -1);
    const type = typePart?.slice(1, -1);
    return `<span class="${typeToCls[type] || ""}">${body}</span>`;
  });
}
