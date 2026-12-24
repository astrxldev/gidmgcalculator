import { ChevronsRightIcon, PencilIcon, PlusIcon } from "lucide-react";
import { ButtonProps, Checkbox } from "@/components/domain";
import { EquipmentIcon } from "@/assets/icons";
import { SavingStepLayout } from "../components/SavingStepLayout";

type EquipmentStepProps = {
  className?: string;
  children: React.ReactNode;
  item: "weapon" | "artifact";
  ctaRef?: ButtonProps["refProp"];
  currentSelected: boolean;
  showUpdate: boolean;
  shouldUpdate: boolean;
  onToggleUpdate: () => void;
  onCreate: () => void;
  onUpdate?: () => void;
  onSkip?: () => void;
};

export function EquipmentStep(props: EquipmentStepProps) {
  const { currentSelected, onUpdate, onSkip } = props;
  return (
    <SavingStepLayout
      className={props.className}
      actions={[
        {
          children: currentSelected ? "Update" : "Equip",
          icon: currentSelected ? <PencilIcon /> : <EquipmentIcon className="text-xl" />,
          hidden: !onUpdate,
          onClick: onUpdate,
        },
        {
          children: "Add new",
          icon: <PlusIcon />,
          refProp: props.ctaRef,
          onClick: props.onCreate,
        },
        {
          children: "Skip",
          icon: <ChevronsRightIcon />,
          hidden: !onSkip,
          onClick: onSkip,
        },
      ]}
    >
      <div className="h-full flex flex-col">
        <div className="grow custom-scrollbar">{props.children}</div>
        {props.showUpdate && !currentSelected && (
          <div className="mt-4">
            <Checkbox checked={props.shouldUpdate} onChange={props.onToggleUpdate}>
              <span>Also update the selected {props.item}</span>
            </Checkbox>
          </div>
        )}
      </div>
    </SavingStepLayout>
  );
}
