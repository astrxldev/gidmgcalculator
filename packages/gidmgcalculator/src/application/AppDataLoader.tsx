import { useQuery } from "@tanstack/react-query";
import { useEffect, useLayoutEffect } from "react";
import { secondsToTimeString } from "ron-utils";
import { Button } from "@/components/ui/button";
import { useTimer } from "@/hooks/useTimer";
import { appDataQueryOptions } from "@/services/app-data";
import { updateUI } from "@Store/ui";

export function AppDataLoader() {
  const { isSuccess, isError, error, refetch } = useQuery(appDataQueryOptions);
  const { seconds, start } = useTimer();

  useLayoutEffect(() => {
    if (isSuccess) updateUI({ appReady: true });
  }, [isSuccess]);

  useEffect(() => {
    if (isError) start(error.data.cooldown ?? 10);
  }, [isError, error]);

  if (!isError) return null;

  return (
    <div role="alert" className="flex items-center justify-center gap-3 p-2 text-sm">
      <span>
        {error.message}
        {seconds > 0 && ` Retry in ${secondsToTimeString(seconds)}s.`}
      </span>
      <Button size="sm" disabled={seconds > 0} onClick={() => void refetch()}>
        Retry
      </Button>
    </div>
  );
}
