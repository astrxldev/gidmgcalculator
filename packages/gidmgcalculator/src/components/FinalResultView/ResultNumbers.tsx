import { resultReference, type ResultSource } from "./resultReference";
import { createContext, Fragment, useContext, useState, type ReactNode } from "react";

type Transfer = { reference: string } | null;
export const ResultTransfer = createContext<{
  pending: Transfer;
  setPending: (transfer: Transfer) => void;
} | null>(null);

export function ResultTransferProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Transfer>(null);
  return (
    <ResultTransfer.Provider value={{ pending, setPending }}>{children}</ResultTransfer.Provider>
  );
}

export function ResultNumbers({ values, ...source }: { values: number[] } & ResultSource) {
  const transfer = useContext(ResultTransfer);
  if (!values.length) return "-";
  if (!transfer) return values.join(" + ");
  return values.map((value, index) => (
    <Fragment key={index}>
      {index > 0 && " + "}
      <button
        type="button"
        title="Link to selected spreadsheet cell"
        className="cursor-pointer rounded px-0.5 underline decoration-dotted underline-offset-4 hover:bg-muted hover:decoration-solid"
        onPointerDown={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        onMouseDown={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        onClick={(event) => {
          event.stopPropagation();
          transfer.setPending({ reference: resultReference(source, index) });
        }}
      >
        {value}
      </button>
    </Fragment>
  ));
}
