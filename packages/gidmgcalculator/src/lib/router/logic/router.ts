import isEqual from "react-fast-compare";
import { Subject } from "ron-utils";

import type { SearchParams } from "../types";

import {
  checkIsChildSegments,
  getSearchParams,
  objectToSearchString,
  toPathSegments,
} from "../utils";

let pathname = "/";
let searchParams: SearchParams = {};
let navigateNext: ((url: string, replace: boolean) => void) | undefined;
export function bindNavigation(navigate: typeof navigateNext) {
  navigateNext = navigate;
  return () => {
    navigateNext = undefined;
  };
}
export function syncLocation(path: string, search: SearchParams) {
  handleNewLocation(path, search);
}

const pathnameSubject = new Subject<string>();
const searchParamsSubject = new Subject<SearchParams>();

export const store = {
  subscribePathname: pathnameSubject.subscribe.bind(pathnameSubject),
  subscribeSearchParams: searchParamsSubject.subscribe.bind(searchParamsSubject),
  getPathname: () => pathname,
  getSearchParams: () => searchParams,
};

function handleNewLocation(path: string, search: SearchParams) {
  let isNewPath = false;
  let isNewSearch = false;

  if (path !== pathname) {
    isNewPath = true;
    pathname = path;
    pathnameSubject.next(pathname);
  }

  if (!isEqual(search, searchParams)) {
    isNewSearch = true;
    searchParams = search;
    searchParamsSubject.next(searchParams);
  }

  return isNewPath || isNewSearch;
}

export function watchPopState() {
  const handlePopState = () => {
    handleNewLocation(window.location.pathname, getSearchParams());
  };

  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}

type NavigateParams = {
  to?: string;
  search?: SearchParams;
  replaceSearch?: boolean;
  replaceHistory?: boolean;
};

export function navigate(params: NavigateParams) {
  const { search = {}, replaceHistory = false } = params;
  const replaceSearch = params.to ? true : params.replaceSearch;

  const newSearchParams = replaceSearch
    ? search
    : {
        ...getSearchParams(),
        ...search,
      };

  const targetPath = params.to || pathname;
  const isNewLocation = targetPath !== pathname || !isEqual(searchParams, newSearchParams);

  if (isNewLocation) {
    const searchString = objectToSearchString(newSearchParams);
    const newFullpath = targetPath + (searchString ? `?${searchString}` : "");
    navigateNext?.(newFullpath, replaceHistory);

    return true;
  }

  return false;
}

export function isRouteActive(path: string) {
  return path === "/"
    ? pathname === "/"
    : checkIsChildSegments(toPathSegments(path), toPathSegments(pathname));
}

type SetSearchParamsOptions = {
  replace?: boolean;
  replaceHistory?: boolean;
};

export function setSearchParams<T extends SearchParams = SearchParams>(
  params: T | null,
  options: SetSearchParamsOptions = {},
) {
  return navigate({
    search: params || {},
    replaceSearch: params === null || options.replace,
    replaceHistory: options.replaceHistory,
  });
}

export const router = {
  navigate,
  setSearchParams,
  isRouteActive,
  subscribePathname: store.subscribePathname,
  subscribeSearchParams: store.subscribeSearchParams,
};

export type Router = typeof router;
