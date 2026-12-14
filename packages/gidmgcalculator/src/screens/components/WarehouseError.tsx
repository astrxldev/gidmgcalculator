import { FallbackProps } from "react-error-boundary";
import { DownloadIcon } from "lucide-react";
import { Button, WarehouseLayout } from "@/components/domain";

import { SystemError } from "@/logic/SystemError";
import { useDispatch } from "@Store/hooks";
import { updateUI } from "@Store/ui";
import { fixV4MigrationError } from "@Store/userdbSlice";

export function WarehouseError({ error, resetErrorBoundary }: FallbackProps) {
  const dispatch = useDispatch();

  const fixable = error instanceof SystemError && error.detail.type === "V4_MIGRATION_ERROR";

  const openDownloadModal = () => updateUI({ appModalType: "DOWNLOAD" });

  const handleFix = () => {
    dispatch(fixV4MigrationError());
    resetErrorBoundary();
  };

  return (
    <WarehouseLayout className="h-full">
      {fixable ? (
        <div className="size-full flex flex-col items-center gap-3">
          <p className="text-lg text-destructive">There was an error loading your data.</p>
          <Button variant="primary" onClick={handleFix}>
            Let's fix it!
          </Button>
        </div>
      ) : (
        <div className="size-full">
          <p className="text-lg text-center text-destructive">
            There was an error loading your data. You can download and send me your data for
            troubleshooting.
          </p>
          <div className="mt-4 flex justify-center">
            <Button onClick={openDownloadModal} icon={<DownloadIcon />}>
              Download
            </Button>
          </div>
        </div>
      )}
    </WarehouseLayout>
  );
}
