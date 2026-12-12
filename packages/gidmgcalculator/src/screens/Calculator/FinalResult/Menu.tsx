import { Button as UiButton } from "@/components/ui/button";
import { useState } from "react";
import { FaExpandArrowsAlt } from "react-icons/fa";
import { MdMoreVert } from "react-icons/md";
import { BiDetail } from "react-icons/bi";
import { useClickOutside, Modal, CloseButton } from "@/components/domain";

import { updateUI } from "@Store/ui";

export function Menu(props: { calcResultRender: React.ReactNode }) {
  const [menuDropped, setMenuDropped] = useState(false);
  const [resultsEnlarged, setResultsEnlarged] = useState(false);

  const wrapperRef = useClickOutside<HTMLDivElement>(() => setMenuDropped(false));

  const menuItems = [
    {
      icon: BiDetail,
      text: "Tracker",
      className: "flex hover:bg-primary text-primary-foreground",
      onClick: () => {
        updateUI({ trackerState: "open" });
      },
    },
    {
      icon: FaExpandArrowsAlt,
      text: "Expand",
      className: "hover:bg-primary text-primary-foreground hidden xm:flex",
      onClick: () => setResultsEnlarged(true),
    },
  ];

  const closeEnlargedView = () => {
    setResultsEnlarged(false);
  };

  return (
    <div ref={wrapperRef} className="absolute top-2 right-2 w-8">
      <UiButton
        variant="ghost"
        className={
          "w-8 h-8 flex-center" +
          (menuDropped ? "" : "")
        }
        onClick={() => setMenuDropped(!menuDropped)}
      >
        <MdMoreVert />
      </UiButton>

      <div
        className={
          "absolute right-0 z-10 mt-1 rounded bg-secondary text-foreground hide-scrollbar" +
          (menuDropped ? "" : " max-h-0")
        }
      >
        <div className="py-1 flex flex-col">
          {menuItems.map((item, i) => {
            return (
              <span
                key={i}
                className={
                  "px-2 py-1 items-center font-medium cursor-default " + (item.className || "")
                }
                onClick={() => {
                  item.onClick();
                  setMenuDropped(false);
                }}
              >
                <item.icon />
                <span className="ml-2">{item.text}</span>
              </span>
            );
          })}
        </div>
      </div>

      <Modal.Core
        active={resultsEnlarged}
        className={[Modal.LARGE_HEIGHT_CLS, "p-4 pt-2 rounded-lg  bg-secondary"]}
        onClose={closeEnlargedView}
      >
        <CloseButton className={Modal.CLOSE_BTN_CLS} boneOnly onClick={closeEnlargedView} />
        {props.calcResultRender}
      </Modal.Core>
    </div>
  );
}
