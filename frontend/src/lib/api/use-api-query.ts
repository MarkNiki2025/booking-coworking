"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, isAbortError } from "./client";

export interface ApiQuery<T> {
  /** Last loaded data; kept while a new request (e.g. after a filter change) is loading */
  data: T | undefined;
  error: ApiError | null;
  isLoading: boolean;
  reload: () => void;
}

interface Result<T> {
  key: string;
  data: T | undefined;
  error: ApiError | null;
}

/**
 * Loads data when the component mounts and again whenever `key` changes.
 * `key` must describe everything the fetcher depends on (usually JSON of the query).
 * A request that became stale is cancelled.
 */
export function useApiQuery<T>(
  key: string,
  fetcher: (signal: AbortSignal) => Promise<T>,
): ApiQuery<T> {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const requestKey = `${key}#${version}`;

  useEffect(() => {
    const controller = new AbortController();
    fetcher(controller.signal)
      .then((data) => setResult({ key: requestKey, data, error: null }))
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        const apiError = error instanceof ApiError ? error : new ApiError(0, { code: "UNKNOWN" });
        setResult((prev) => ({ key: requestKey, data: prev?.data, error: apiError }));
      });
    return () => controller.abort();
    // `key` stands for the fetcher's inputs, so a new fetcher function alone must not refetch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = result?.key === requestKey ? result : null;

  return {
    data: result?.data,
    error: current?.error ?? null,
    isLoading: current === null,
    reload,
  };
}
