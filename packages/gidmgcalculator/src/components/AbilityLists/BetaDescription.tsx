import releasedTerms from "@/data/release73-terms.json";
import terms from "@/data/beta74-terms.json";

export function BetaDescription({ text }: { text?: string }) {
  return (
    <div className="space-y-3 whitespace-pre-wrap">
      <p>{text}</p>
      {Object.entries({ ...terms, ...releasedTerms }).map(([name, definition]) =>
        text?.includes(name) ? (
          <details key={name}>
            <summary className="cursor-pointer font-semibold">{name}</summary>
            <p className="pt-1">{definition}</p>
          </details>
        ) : null,
      )}
    </div>
  );
}
