import type { AppModalType } from "@/store/ui/types";
import type { ReactNode } from "react";

import {
  CircleHelpIcon,
  DownloadIcon,
  HistoryIcon,
  MapIcon,
  SettingsIcon,
  UploadIcon,
  WrenchIcon,
} from "lucide-react";

export type ModalOption = {
  label: string;
  icon: ReactNode;
  modalType: AppModalType;
};

export const MODAL_OPTIONS: ModalOption[] = [
  {
    label: "Guides",
    icon: <CircleHelpIcon />,
    modalType: "GUIDES",
  },
  {
    label: "Versions",
    icon: <HistoryIcon className="-mx-0.5 text-xl" />,
    modalType: "VERSIONS",
  },
  {
    label: "App Tours",
    icon: <MapIcon />,
    modalType: "TRAVEL_AGENCY",
  },
  {
    label: "Settings",
    icon: <SettingsIcon />,
    modalType: "SETTINGS",
  },
  {
    label: "Download",
    icon: <DownloadIcon />,
    modalType: "DOWNLOAD",
  },
  {
    label: "Upload",
    icon: <UploadIcon />,
    modalType: "UPLOAD",
  },
  {
    label: "Fix my data",
    icon: <WrenchIcon />,
    modalType: "DATA_REPAIR",
  },
];
