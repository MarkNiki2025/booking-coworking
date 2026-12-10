"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";

/**
 * Local state for the search box: typing stays instant, the URL is updated
 * only after the user paused for 300 ms.
 */
export function useSearchInput(urlSearch: string, onCommit: (value: string) => void) {
  const [input, setInput] = useState(urlSearch);
  const [seenUrlSearch, setSeenUrlSearch] = useState(urlSearch);
  const debounced = useDebouncedValue(input, 300);

  // The URL changed from outside (reset button, Back): show its value in the box.
  // The echo of our own commit equals `debounced` and must not overwrite newer typing.
  if (urlSearch !== seenUrlSearch) {
    setSeenUrlSearch(urlSearch);
    if (urlSearch !== debounced.trim()) setInput(urlSearch);
  }

  const commit = useEffectEvent((value: string) => {
    const next = value.trim();
    if (next !== urlSearch) onCommit(next);
  });

  useEffect(() => {
    commit(debounced);
  }, [debounced]);

  return { input, setInput };
}
