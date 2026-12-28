import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks";
import { CalculatorId, calculatorById } from "@Store/calculator/calculatorStore";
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
  const { t } = useTranslation();
  const calculatorId = useContext(CalculatorId);
  const transfer = useContext(ResultTransfer);
  if (!values.length) return "-";
  if (!transfer) return values.join(" + ");
  return values.map((value, index) => (
    <Fragment key={index}>
      {index > 0 && " + "}
      <Button
        variant="ghost"
        size="xs"
        type="button"
        title={t("result.link")}
        className="h-auto px-0.5 tabular-nums max-sm:min-h-11 max-sm:min-w-9 text-inherit underline-offset-4 hover:underline focus-visible:underline"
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
          transfer.setPending({
            reference: resultReference(source, index, calculatorById(calculatorId ?? undefined)),
          });
        }}
      >
        {value}
      </Button>
    </Fragment>
  ));
}
