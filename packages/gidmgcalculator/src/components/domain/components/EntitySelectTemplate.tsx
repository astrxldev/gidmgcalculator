import { useState, useRef, useEffect, useLayoutEffect } from "react";

import { useScreenWatcher } from "../providers";
import { Drawer, DrawerProps } from "./Drawer";
import { Input } from "./Input";
import { Button, CloseButton } from "./Button";
import { Modal } from "./Modal";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Checkbox } from "./Checkbox";
import { FilterSvg, SearchSvg } from "./svg-icons";

export type EntitySelectRenderArgs = {
  isMultiSelect: boolean;
  searchOn: boolean;
  keyword: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
};

export type EntitySelectTemplateProps = {
  title: React.ReactNode;
  hasMultipleMode?: boolean;
  hasSearch?: boolean;
  hasFilter?: boolean;
  filterTransitionDuration?: DrawerProps["transitionDuration"];
  /** Default 360px */
  filterWrapWidth?: DrawerProps["width"];
  /** Default true */
  filterToggleable?: boolean;
  initialFilterOn?: boolean;
  extra?: React.ReactNode;
  children: (args: EntitySelectRenderArgs) => React.ReactNode;
  renderFilter?: (setFilterOn: (on: boolean) => void) => React.ReactNode;
  onClose: () => void;
};

export function EntitySelectTemplate({
  title,
  hasMultipleMode,
  hasSearch,
  hasFilter,
  filterTransitionDuration,
  filterWrapWidth = 360,
  filterToggleable = true,
  initialFilterOn = false,
  extra,
  children,
  renderFilter,
  onClose,
}: EntitySelectTemplateProps) {
  const screenWatcher = useScreenWatcher();
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const timeoutId = useRef<NodeJS.Timeout | undefined>(undefined);

  const [filterOn, setFilterOn] = useState(initialFilterOn);
  const [searchOn, setSearchOn] = useState(false);
  const [isMultiSelect, setIsMultiSelect] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");

  useEffect(() => {
    const focus = (e: KeyboardEvent) => {
      if (
        hasSearch &&
        e.key.length === 1 &&
        e.key !== " " &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !document.activeElement?.matches("input,textarea,[contenteditable]")
      ) {
        inputRef.current?.focus();
      }
    };
    document.body.addEventListener("keydown", focus);

    return () => {
      document.body.removeEventListener("keydown", focus);
    };
  }, [hasSearch]);

  useLayoutEffect(() => {
    clearTimeout(timeoutId.current);

    timeoutId.current = setTimeout(() => {
      setDebouncedKeyword(keyword);
    }, 100);
    return () => clearTimeout(timeoutId.current);
  }, [keyword]);

  useLayoutEffect(() => {
    if (searchOn) inputRef.current?.focus();
  }, [searchOn]);

  const toggleFilter = (on?: boolean) => {
    if (filterToggleable) setFilterOn(on ?? !filterOn);
  };

  let searchTool: React.JSX.Element | null = null;
  const searchInput = (
    <Input
      ref={inputRef}
      className="w-28 leading-5"
      aria-label="Search by name"
      placeholder="Search..."
      disabled={filterOn}
      value={keyword}
      onChange={setKeyword}
    />
  );

  if (hasSearch) {
    if (screenWatcher.isFromSize("sm")) {
      searchTool = searchInput;
    } else {
      searchTool = (
        <Popover open={searchOn} onOpenChange={setSearchOn}>
          <PopoverTrigger asChild>
            <Button
              aria-label="Search"
              variant={searchOn ? "active" : "default"}
              shape="square"
              size="small"
              disabled={filterOn}
              icon={<SearchSvg />}
              onClick={() => {
                const newSearchOn = !searchOn;
                setSearchOn(newSearchOn);

                if (!newSearchOn) {
                  setKeyword("");
                }
              }}
            />
          </PopoverTrigger>
          <PopoverContent className="w-auto">{searchInput}</PopoverContent>
        </Popover>
      );
    }
  }

  return (
    <div className="h-full flex flex-col rounded-lg">
      <CloseButton className="absolute top-2 right-2 z-20" boneOnly onClick={onClose} />

      <Modal.Header withDivider>
        <div className="text-center flex items-center justify-between relative">
          <div>{title}</div>

          <div className="mr-6 pr-4 flex items-center">
            {extra}

            <div className="flex items-center gap-3 peer">
              {searchTool}

              {hasFilter ? (
                <Button
                  aria-label="Filters"
                  aria-expanded={filterOn}
                  variant={filterOn ? "active" : "default"}
                  shape="square"
                  size="small"
                  icon={<FilterSvg />}
                  disabled={!filterToggleable}
                  onClick={() => toggleFilter()}
                />
              ) : null}
            </div>

            {hasMultipleMode ? (
              <span className="ml-2 h-6 text-white peer-not-empty:pl-2 border-l border-border">
                <Checkbox onChange={setIsMultiSelect}>Multiple</Checkbox>
              </span>
            ) : null}
          </div>
        </div>
      </Modal.Header>

      <div ref={bodyRef} className="p-3 pb-4 grow overflow-hidden relative sm:p-4">
        {children({
          isMultiSelect,
          searchOn,
          keyword: debouncedKeyword,
          inputRef,
        })}

        <Drawer
          title="Filters"
          active={filterOn}
          className=""
          width={screenWatcher.isFromSize("sm") ? filterWrapWidth : "100%"}
          transitionDuration={filterTransitionDuration}
          closeOnMaskClick={filterToggleable}
          destroyOnClose
          onClose={() => toggleFilter(false)}
          getContainer={() => bodyRef.current}
        >
          {renderFilter?.(setFilterOn)}
        </Drawer>
      </div>
    </div>
  );
}
