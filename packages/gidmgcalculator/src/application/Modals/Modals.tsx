import { AccountDialog } from "@/cloud/CloudSettings";
import { Modal } from "@/components/domain";

import { updateUI, useUIStore } from "@Store/ui";

// Component
import { DataRepair } from "./DataRepair";
import { Donate } from "./Donate";
import { Download } from "./Download";
import { EnhanceNoticeModal } from "./EnhanceNotice";
import { Guides } from "./Guides";
import { SettingsModal } from "./Settings";
import { TravelAgencyModals } from "./TravelAgency";
import { UploadModals } from "./Upload";
import { VersionsView } from "./VersionsView";

export function Modals() {
  const appModalType = useUIStore((state) => state.appModalType);

  const closeModal = () => updateUI({ appModalType: "" });

  return (
    <>
      <Modal
        active={appModalType === "GUIDES"}
        title="Guides"
        preset="large"
        withHeaderDivider={false}
        bodyCls="pt-0"
        onClose={closeModal}
      >
        <Guides />
      </Modal>

      <Modal.Core accessibleTitle="Version history"
        active={appModalType === "VERSIONS"}
        preset="small"
        className="max-h-[90vh] p-4 bg-popover flex flex-col gap-2"
        onClose={closeModal}
      >
        <VersionsView className="grow overflow-y-auto" />
        <Modal.Actions
          justify="center"
          confirmButtonProps={{
            hidden: true,
          }}
          cancelButtonProps={{
            size: "small",
            children: "Close",
          }}
          onCancel={closeModal}
        />
      </Modal.Core>

      <AccountDialog open={appModalType === "ACCOUNT"} onClose={closeModal} />
      <SettingsModal active={appModalType === "SETTINGS"} onClose={closeModal} />

      <Modal
        active={appModalType === "DOWNLOAD"}
        title="Download"
        preset="small"
        className="bg-card"
        onClose={closeModal}
      >
        <Download />
      </Modal>

      <UploadModals active={appModalType === "UPLOAD"} onClose={closeModal} />

      <Modal
        active={appModalType === "DONATE"}
        title={<p className="text-center">Donate</p>}
        preset="small"
        withHeaderDivider={false}
        className="bg-card"
        onClose={closeModal}
      >
        <Donate />
      </Modal>

      <Modal
        active={appModalType === "DATA_REPAIR"}
        title="Fix my data"
        preset="small"
        className="bg-card"
        onClose={closeModal}
      >
        <DataRepair />
      </Modal>

      <TravelAgencyModals active={appModalType === "TRAVEL_AGENCY"} onClose={closeModal} />

      <EnhanceNoticeModal active={appModalType === "CHAR_ENHANCE_NOTICE"} onClose={closeModal} />
    </>
  );
}
