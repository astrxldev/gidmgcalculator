import { useEffect } from "react";
import { ChevronRightIcon, Redo2Icon } from "lucide-react";
import { secondsToTimeString } from "ron-utils";
import { Button, clsx, Skeleton } from "@/components/domain";

import { useTimer } from "@/hooks/useTimer";
import { useDataImportState } from "../DataImporter";
import { STALE_TIME } from "../hooks/useGenshinUser";
import { useLayoutState } from "../Layout";

export type AccountInfoProps = {
  className?: string;
};

export function AccountInfo({ className }: AccountInfoProps) {
  const { isMobile, goToSection } = useLayoutState();
  const { data: genshinUser, isLoading, isError, error } = useDataImportState();
  const cls = ["p-3 rounded-lg bg-card", className];

  if (isLoading) {
    return (
      <div className={clsx(cls, "flex flex-col gap-2")}>
        <div className="h-8 flex items-center">
          <Skeleton className="w-24 h-6 rounded-sm" />
        </div>
        <div className="h-6 flex items-center">
          <Skeleton className="w-8/10 h-4 rounded-sm" />
        </div>
      </div>
    );
  }

  const actions = (
    <div className="mt-3 flex justify-end gap-3">
      <RefreshButton />

      {isMobile && !isError && (
        <Button
          icon={<ChevronRightIcon className="text-2xl" />}
          onClick={() => goToSection("RESULTS")}
        />
      )}
    </div>
  );

  if (genshinUser) {
    return (
      <div className={clsx(cls, "flex flex-col gap-2")}>
        <p>
          <span className="text-2xl font-bold">{genshinUser.name}</span>
          <span className="text-xl text-muted-foreground"> | AR {genshinUser.level}</span>
        </p>
        <p className="text-muted-foreground">{genshinUser.signature}</p>

        {actions}
      </div>
    );
  }

  if (error) {
    return (
      <div className={clsx(cls)}>
        <div className="py-4 text-destructive flex-center">Error: {error.message}</div>
        {actions}
      </div>
    );
  }

  return null;
}

export function RefreshButton() {
  const { dataUpdatedAt, isRefetching, isError, refetch } = useDataImportState();
  const { seconds, start } = useTimer();

  const actionText = isError ? "Retry" : "Refresh";

  useEffect(() => {
    start(STALE_TIME / 1000, dataUpdatedAt || Date.now());
  }, [dataUpdatedAt]);

  return (
    <Button
      icon={<Redo2Icon />}
      disabled={seconds > 0 || isRefetching}
      onClick={() => void refetch()}
    >
      {seconds > 0 ? `${actionText} in ${secondsToTimeString(seconds)}` : actionText}
    </Button>
  );
}
