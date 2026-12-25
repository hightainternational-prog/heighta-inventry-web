"use client";

import { useCallback, useMemo, useState } from "react";

import type { PageQuery } from "@/types/common";

export interface UseTableStateOptions {
  initialPage?: number;
  initialLimit?: number;
  initialSortBy?: string;
  initialSortOrder?: "asc" | "desc";
  initialIsActive?: "all" | "true" | "false";
}

export function useTableState(options: UseTableStateOptions = {}) {
  const [page, setPage] = useState(options.initialPage ?? 1);
  const [limit, setLimit] = useState(options.initialLimit ?? 20);
  const [search, setSearchState] = useState("");
  const [sortBy, setSortBy] = useState<string | undefined>(options.initialSortBy);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">(
    options.initialSortOrder ?? "desc"
  );
  const [isActive, setIsActiveState] = useState<"all" | "true" | "false">(
    options.initialIsActive ?? "all"
  );

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPage(1);
  }, []);

  const setIsActive = useCallback((value: "all" | "true" | "false") => {
    setIsActiveState(value);
    setPage(1);
  }, []);

  const toggleSort = useCallback(
    (column: string) => {
      if (sortBy === column) {
        setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
      } else {
        setSortBy(column);
        setSortOrder("asc");
      }

      setPage(1);
    },
    [sortBy]
  );

  const queryParams: PageQuery = useMemo(
    () => ({
      page,
      limit,
      search: search.trim() || undefined,
      sortBy,
      sortOrder: sortBy ? sortOrder : undefined,
      isActive:
        isActive === "all" ? undefined : isActive === "true",
    }),
    [page, limit, search, sortBy, sortOrder, isActive]
  );

  return {
    page,
    setPage,
    limit,
    setLimit,
    search,
    setSearch,
    sortBy,
    sortOrder,
    toggleSort,
    isActive,
    setIsActive,
    queryParams,
  };
}
