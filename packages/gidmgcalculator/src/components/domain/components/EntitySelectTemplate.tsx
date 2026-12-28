import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { FunnelIcon, SearchIcon } from "lucide-react";

import { useScreenWatcher } from "../providers";
import { Input } from "./Input";
import { CloseButton } from "./Button";
import { Button } from "@/components/ui/button";
import { Modal } from "./Modal";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Checkbox } from "./Checkbox";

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
  inlineFilter?: boolean;
  filterActive?: boolean;
  extra?: React.ReactNode;
  children: (args: EntitySelectRenderArgs) => React.ReactNode;
  renderFilter?: (setFilterOn: (on: boolean) => void) => React.ReactNode;
  onClose: () => void;
};

export function EntitySelectTemplate({
  title,
  hasMultipleMode,
  hasSearch,
  inlineFilter,
  filterActive,
  extra,
  children,
  renderFilter,
  onClose,
}: EntitySelectTemplateProps) {
  const screenWatcher = useScreenWatcher();
  const inputRef = useRef<HTMLInputElement>(null);
  const timeoutId = useRef<NodeJS.Timeout | undefined>(undefined);

  const [filterOn, setFilterOn] = useState(false);
  const [searchOn, setSearchOn] = useState(false);
  const [isMultiSelect, setIsMultiSelect] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");

  useEffect(() => {
    const focus = (e: KeyboardEvent) => {
      if (
        hasSearch &&
        !filterOn &&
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
  }, [hasSearch, filterOn]);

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

  const filterButton = (
    <Button
      aria-label="Filters"
      aria-expanded={filterOn}
      variant={filterActive || filterOn ? "default" : "outline"}
      size="icon"
      onClick={inlineFilter ? () => setFilterOn(!filterOn) : undefined}
    >
      <FunnelIcon />
    </Button>
  );

  let searchTool: React.JSX.Element | null = null;
  const searchInput = (
    <Input
      ref={inputRef}
      className="w-72 max-w-[calc(100vw-3rem)] leading-5 sm:w-48 md:w-64 lg:w-80"
      aria-label="Search by name"
      placeholder="Search..."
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
            <Button aria-label="Search" variant="outline" size="icon">
              <SearchIcon />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto">{searchInput}</PopoverContent>
        </Popover>
      );
    }
  }

  return (
    <div className="relative flex h-full flex-col">
      <Modal.Header withDivider>
        <div className="flex items-center gap-2">
          <div className="mr-auto min-w-0">{title}</div>

          <div className="flex min-w-0 items-center">
            {extra}

            <div className="peer flex min-w-0 items-center gap-2">
              {searchTool}

              {renderFilter && (inlineFilter ? filterButton : (
                <Popover open={filterOn} onOpenChange={setFilterOn}>
                  <PopoverTrigger asChild>{filterButton}</PopoverTrigger>
                  <PopoverContent
                    align="end"
                    sideOffset={8}
                    collisionPadding={12}
                    aria-label="Filters"
                    className="max-h-(--radix-popover-content-available-height) w-96 max-w-[calc(100vw-2rem)] overflow-y-auto p-4"
                  >
                    {renderFilter(setFilterOn)}
                  </PopoverContent>
                </Popover>
              ))}
            </div>

            {hasMultipleMode ? (
              <span className="ml-2 shrink-0 border-l border-border peer-not-empty:pl-2">
                <Checkbox onChange={setIsMultiSelect}>Multiple</Checkbox>
              </span>
            ) : null}
          </div>
          <CloseButton boneOnly onClick={onClose} />
        </div>
      </Modal.Header>

      <div className="relative min-h-0 grow overflow-hidden p-3 pb-4 sm:p-4">
        <div className="h-full" hidden={inlineFilter && filterOn}>
          {children({
            isMultiSelect,
            searchOn,
            keyword: debouncedKeyword,
            inputRef,
          })}
        </div>
        {inlineFilter && filterOn && renderFilter?.(setFilterOn)}
      </div>
    </div>
  );
}
