import { ReactNode, useId, useState } from "react";
import { PlusIcon } from "lucide-react";
import {
  Button,
  CloseButton,
  InputNumber,
  Modal,
  ModalProps,
  TrashCanSvg,
} from "@/components/domain";

export type ModItemRenderConfig = {
  label: string;
  value: number;
  min: number;
  max: number;
};

type CreateFormProps = {
  id: string;
  onSubmit: () => void;
};

type CustomModLayoutProps = {
  items: ModItemRenderConfig[];
  createModalProps?: Pick<ModalProps, "title" | "style">;
  copySelect: ReactNode;
  onValueChange: (value: number, index: number) => void;
  onRemoveItem: (index: number) => void;
  onRemoveAll: () => void;
  renderCreateForm: (props: CreateFormProps) => React.JSX.Element;
};

export function CustomModLayout({
  items,
  createModalProps,
  copySelect,
  onValueChange,
  onRemoveItem,
  onRemoveAll,
  renderCreateForm,
}: CustomModLayoutProps) {
  const id = useId();
  const [modalOn, setModalOn] = useState(false);

  const closeModal = () => setModalOn(false);

  return (
    <div className="flex flex-col">
      <div className="mt-3 flex justify-between">
        <Button
          title="Discard all"
          icon={<TrashCanSvg />}
          disabled={items.length === 0}
          onClick={onRemoveAll}
        />
        <Button
          title="Add"
          icon={<PlusIcon />}
          variant="primary"
          disabled={items.length > 9}
          onClick={() => setModalOn(true)}
        />
      </div>

      {copySelect}

      <div
        className="mt-6 flex flex-col-reverse flex flex-col gap-4 space-y-reverse"
        style={{ marginLeft: "-0.5rem" }}
      >
        {items.map((item, itemI) => {
          return (
            <div key={itemI} className="flex items-center">
              <CloseButton boneOnly onClick={() => onRemoveItem(itemI)} />

              <p className="pl-1 pr-2 text-sm capitalize">{item.label}</p>

              <InputNumber
                className="ml-auto w-16"
                size="medium"
                min={item.min}
                max={item.max}
                maxDecimalDigits={1}
                step="0.1"
                value={item.value}
                onChange={(value) => onValueChange(value, itemI)}
              />
            </div>
          );
        })}
      </div>

      <Modal
        active={modalOn}
        className="bg-card"
        formId={id}
        {...createModalProps}
        withActions
        withHeaderDivider={false}
        onClose={closeModal}
      >
        {renderCreateForm({ id, onSubmit: closeModal })}
      </Modal>
    </div>
  );
}
