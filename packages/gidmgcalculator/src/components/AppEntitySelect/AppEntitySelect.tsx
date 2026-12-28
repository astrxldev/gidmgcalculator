import { ReactNode } from "react";
import { EntitySelectTemplate } from "@/components/domain";

import type { AppEntityOptionModel } from "./types";
import { AppEntityOptions, type AppEntityOptionsProps } from "./AppEntityOptions";

export type AppEntitySelectProps<T extends AppEntityOptionModel = AppEntityOptionModel> =
  AppEntityOptionsProps<T> & {
    title: ReactNode;
    hasMultipleMode?: boolean;
    hasSearch?: boolean;
    renderFilter?: (setFilterOn: (on: boolean) => void) => ReactNode;
    onClose: () => void;
  };

export function AppEntitySelect<T extends AppEntityOptionModel = AppEntityOptionModel>({
  data,
  initialActiveCode,
  hiddenCodes,
  emptyText,
  hasConfigStep,
  shouldHideSelected,
  renderOptionConfig,
  onChange,
  onClose,
  ...restProps
}: AppEntitySelectProps<T>) {
  return (
    <EntitySelectTemplate {...restProps} filterActive={!!hiddenCodes?.size} onClose={onClose}>
      {(renderProps) => {
        return (
          <AppEntityOptions
            onClose={onClose}
            {...renderProps}
            {...{
              data,
              initialActiveCode,
              hiddenCodes,
              emptyText,
              hasConfigStep,
              shouldHideSelected,
              renderOptionConfig,
              onChange,
            }}
          />
        );
      }}
    </EntitySelectTemplate>
  );
}
