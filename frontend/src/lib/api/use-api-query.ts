"use client";

import { useCallback, useEffect, useState, useEffectEvent } from "react";
import { ApiError } from "./client";

export interface ApiQuery<T> {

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

export function useApiQuery<T>(
  key: string,
  fetcher: (signal: AbortSignal) => Promise<T>,
): ApiQuery<T> {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const requestKey = `${key}#${version}`;
  const runFetch = useEffectEvent((signal: AbortSignal) => fetcher(signal));

  useEffect(() => {
    const controller = new AbortController();
    runFetch(controller.signal).then(/* ... */);
    return () => controller.abort();
  }, [requestKey]); // no eslint-disable needed

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = result?.key === requestKey ? result : null;

  return {
    data: result?.data,
    error: current?.error ?? null,
    isLoading: current === null,
    reload,
  };
}
