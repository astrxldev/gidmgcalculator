import { readResult, resultReference } from "@/components/FinalResultView/resultReference";
import { ResultTransfer } from "@/components/FinalResultView/ResultNumbers";
import { toast } from "sonner";
import { useContext, useEffect, useRef, useState } from "react";
import { createUniver, LocaleType, type IWorkbookData } from "@univerjs/presets";
import {
  IEditorService,
  InsertTextCommand,
  UniverSheetsCorePreset,
  type FWorkbook,
} from "@univerjs/preset-sheets-core";
import enUS from "@univerjs/preset-sheets-core/locales/en-US";
import "@univerjs/preset-sheets-core/lib/index.css";

import { getTableKeys } from "@/components/FinalResultView/utils";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks";
import { useCalcStore, useShallowCalcStore } from "@Store/calculator";

import { useCloudStatus } from "@/cloud/CloudSettings";
import { account, storage, scoped } from "@/cloud/client";
const storageKey = "calculator-spreadsheet";
let fallback: IWorkbookData | undefined;

function loadWorkbook() {
  if (fallback) return fallback;
  try {
    const saved = storage.getItem(storageKey) ?? sessionStorage.getItem(scoped(storageKey));
    if (saved) return JSON.parse(saved) as IWorkbookData;
  } catch {
    // Storage may be disabled in private browsing.
  }
  return { name: "Calculator" };
}

function useResultRows() {
  const { t } = useTranslation();
  const { activeId, comparedIds, setupManagers, setupsById } = useShallowCalcStore(
    ({ activeId, comparedIds, setupManagers, setupsById }) => ({
      activeId,
      comparedIds,
      setupManagers,
      setupsById,
    }),
  );
  const ids = comparedIds.length > 1 ? comparedIds : [activeId];

  return ids.flatMap((id) => {
    const { main, result, calcItems } = setupsById[id];
    const setup = setupManagers.find((info) => info.ID === id)?.name ?? "";
    const keys = getTableKeys(
      main.data.calcList,
      main.weapon.data.calcItems,
      calcItems.map((item) => item.name),
    );

    return keys.flatMap(({ main: group, subs }) => {
      const section =
        group === "WP"
          ? "Weapon"
          : group === "RXN"
            ? "Reaction"
            : group === "EXTRA"
              ? "Extra"
              : t(group);
      return subs.flatMap((key) => {
        const item = result[group].get(key);
        if (!item) return [];
        const label = group === "RXN" ? t(key) : key;
        const parts =
          item.type === "attack" || item.type === "reaction"
            ? item.results
            : [{ base: item.result, crit: 0, average: item.result }];
        return parts
          .map((part, i) => ({
            setup,
            section,
            name: parts.length > 1 ? label + " (" + (i + 1) + ")" : label,
            values: (["base", "crit", "average"] as const).map((aspect) =>
              Math.round(part[aspect])
                ? resultReference({ group, keyName: key, aspect, setupId: id }, i)
                : null,
            ),
          }))
          .filter((row) => row.values.some((value) => value !== null));
      });
    });
  });
}

export default function ResultSpreadsheet() {
  const container = useRef<HTMLDivElement>(null);
  const workbook = useRef<FWorkbook | null>(null);
  const insertReference = useRef<(reference: string) => boolean>(() => false);
  const rows = useResultRows();
  const cloudStatus = useCloudStatus();
  const [sheetStatus, setSheetStatus] = useState(() =>
    storage.getItem(storageKey) ? "Saved locally" : "Autosave on",
  );
  const [status, setStatus] = useState("");

  useEffect(() => {
    const host = document.createElement("div");
    host.className = "h-full w-full";
    container.current!.append(host);
    const { univer, univerAPI } = createUniver({
      locale: LocaleType.EN_US,
      locales: { [LocaleType.EN_US]: enUS },
      presets: [UniverSheetsCorePreset({ container: host })],
    });
    const formula = univerAPI.getFormula();
    formula.registerFunction("GIRESULT", readResult, "Live calculator result");
    const book = univerAPI.createWorkbook(loadWorkbook());
    const editors = univer.__getInjector().get(IEditorService);
    insertReference.current = (reference) => {
      const editor = book.isCellEditing() ? editors.getFocusEditor() : null;
      if (!editor) return false;
      const text = editor.getDocumentData().body?.dataStream.replace(/\r\n$/, "") ?? "";
      if (text && !text.startsWith("=")) return false;
      // Use the typing command so the formula bar and cell editor stay in sync.
      const range = editor.getSelectionRanges()[0] ?? {
        startOffset: text.length,
        endOffset: text.length,
        collapsed: true,
      };
      return univerAPI.syncExecuteCommand(InsertTextCommand.id, {
        unitId: editor.getEditorId(),
        body: { dataStream: text ? reference : "=" + reference },
        range,
        segmentId: range.segmentId ?? "",
      });
    };
    const unsubscribe = useCalcStore.subscribe((state, previous) => {
      if (state.setupsById !== previous.setupsById || state.activeId !== previous.activeId) {
        formula.executeCalculation();
      }
    });
    workbook.current = book;
    let pendingSave = false;
    let timer: number | undefined;
    const save = () => {
      if (!pendingSave) return;
      window.clearTimeout(timer);
      const snapshot = book.save();
      try {
        storage.setItem(storageKey, JSON.stringify(snapshot));
        sessionStorage.removeItem(scoped(storageKey));
        pendingSave = false;
        setSheetStatus("Saved locally");
        fallback = undefined;
      } catch {
        setSheetStatus("Save failed");
        fallback = snapshot;
        toast.error("Could not save the spreadsheet in this browser.", { id: storageKey });
      }
    };
    function scheduleSave() {
      pendingSave = true;
      setSheetStatus("Saving locally...");

      window.clearTimeout(timer);
      timer = window.setTimeout(save, 400);
    }
    const changes = univerAPI.addEvent(univerAPI.Event.SheetValueChanged, scheduleSave);
    // Sheet creation, renames, column sizing and formatting can leave cell values unchanged.
    const mutations = book.onCommandExecuted(({ id }) => {
      if (id.startsWith("sheet.mutation.")) scheduleSave();
    });
    const onVisibilityChange = () => {
      if (document.hidden) save();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", save);
    return () => {
      changes.dispose();
      mutations.dispose();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", save);
      save();
      unsubscribe();
      insertReference.current = () => false;
      workbook.current = null;
      host.remove();
      // Univer owns a separate React root. Unmount it after this React commit.
      queueMicrotask(() => univer.dispose());
    };
  }, []);

  const { pending, setPending } = useContext(ResultTransfer)!;
  useEffect(() => {
    if (!pending) return;
    const book = workbook.current!;
    const cell = book.getActiveCell() ?? book.getActiveSheet().getRange("A1");
    const inserted = insertReference.current(pending.reference);
    if (!inserted) cell.setFormula("=" + pending.reference);
    const message =
      (inserted ? "Inserted reference in " : "Linked result to ") + cell.getA1Notation();
    setStatus(message);
    toast.success(message, { id: "spreadsheet-copy", duration: 1500 });
    setPending(null);
  }, [pending, setPending]);

  function importResults() {
    const book = workbook.current;
    if (!book) return;
    let index = 1;
    while (book.getSheetByName("Results " + index)) index++;
    const sheet = book.insertSheet("Results " + index);
    book.setActiveSheet(sheet);
    const data = [
      ["Setup", "Section", "Result", "Non-crit", "Crit", "Average"].map((v) => ({ v })),
      ...rows.map(({ setup, section, name, values }) => [
        { v: setup },
        { v: section },
        { v: name },
        ...values.map((ref) => (ref ? { f: "=" + ref } : { v: null })),
      ]),
    ];
    sheet.getRange(0, 0, data.length, 6).setValues(data);
    sheet.setColumnWidth(0, 150).setColumnWidth(1, 145).setColumnWidth(2, 210);
    sheet.getRange("A1:F1").setFontWeight("bold");
    setStatus("Imported " + rows.length + " rows into Results " + index);
  }

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={!rows.length} onClick={importResults}>
          Import all to new sheet
        </Button>
        <span
          className="text-xs text-muted-foreground"
          data-testid="spreadsheet-save-status"
          aria-live="polite"
        >
          {sheetStatus === "Saved locally" && account.id ? cloudStatus : sheetStatus}
        </span>
        <span className="text-xs text-muted-foreground" role="status">
          {status}
        </span>
      </div>
      <div
        className="min-h-0 flex-1 overflow-hidden rounded-lg border bg-white text-black"
        ref={container}
      />
    </div>
  );
}
