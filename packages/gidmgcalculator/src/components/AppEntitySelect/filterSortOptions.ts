import type { AppEntityOptionModel } from "./types";

type Option<T> = {
  key: number;
  hidden: boolean;
  data: T;
};

export function filterSortOptions<T extends AppEntityOptionModel>(
  data: T[],
  hiddenCodeSets: (Set<number> | undefined)[],
  keyword = "",
  minKeywordLen = 1,
): Option<T>[] {
  const query = keyword.trim().toLowerCase();
  const searching = query.length >= minKeywordLen;
  const options = data.map<Option<T>>((item) => ({
    key: item.code,
    hidden:
      hiddenCodeSets.some((set) => set?.has(item.code)) ||
      (searching && !item.name.toLowerCase().includes(query)),
    data: item,
  }));

  if (!searching) return options;

  const rank = (option: Option<T>) =>
    option.hidden ? 2 : option.data.name.toLowerCase().startsWith(query) ? 0 : 1;
  return options.sort((a, b) => rank(a) - rank(b));
}
