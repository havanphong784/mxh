import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useId, useMemo, useRef } from "react";
import { formatErrorMessage } from "@/shared/lib/errors";
import { Avatar as SharedAvatar } from "@/shared/ui/Avatar";
import { Button } from "@/shared/ui/button";
import type { Person } from "./contracts";

export function errorText(error: unknown, fallback: string): string {
  return formatErrorMessage(error, fallback);
}

// Callers key each screen by its data identity. Retry is the only reason to reload within that screen.
export function useResource<T>(
  load: (signal: AbortSignal) => Promise<T>,
  key?: readonly unknown[],
) {
  const id = useId();
  const client = useQueryClient();
  const request = useRef(load);
  useEffect(() => {
    request.current = load;
  }, [load]);
  const keySignature = key ? JSON.stringify(key) : "";
  const queryKey = useMemo(
    () =>
      (keySignature
        ? ["people", ...(JSON.parse(keySignature) as unknown[])]
        : ["people-resource", id]) as readonly unknown[],
    [keySignature, id],
  );
  const query = useQuery<T>({
    queryKey,
    queryFn: ({ signal }) => request.current(signal),
    staleTime: Infinity,
    retry: false,
  });
  const setValue = useCallback(
    (next: T | null | ((previous: T | null) => T | null)) => {
      client.setQueryData<T | undefined>(queryKey, (previous) => {
        const resolved =
          typeof next === "function"
            ? (next as (previous: T | null) => T | null)(previous ?? null)
            : next;
        return resolved ?? undefined;
      });
    },
    [client, queryKey],
  );
  return {
    value: query.data ?? null,
    setValue,
    error: query.error ? errorText(query.error, "Không tải được dữ liệu.") : "",
    reload: () => {
      void query.refetch();
    },
  };
}

export function LoadFailure({
  title,
  error,
  retry,
}: {
  title: string;
  error: string;
  retry: () => void;
}) {
  return (
    <div className="people-state">
      <div role="alert">
        <strong>{title}</strong>
        <p>{error}</p>
      </div>
      <Button className="button" type="button" onClick={retry}>
        Thử lại
      </Button>
    </div>
  );
}

export function Avatar({ person, large }: { person: Person; large?: boolean }) {
  return (
    <SharedAvatar
      user={person}
      className={`people-avatar${large ? " people-avatar-large" : ""}`}
      initialsCount={1}
    />
  );
}
export const formatCount = new Intl.NumberFormat("vi-VN").format;
