import assert from "node:assert/strict";
import test from "node:test";
import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "../src/shared/api/client.ts";
import { queryClient } from "../src/shared/lib/query-client.ts";

test("shared query client uses bounded freshness and avoids focus-driven network work", () => {
  const options = queryClient.getDefaultOptions().queries;
  assert.equal(options?.staleTime, 30_000);
  assert.equal(options?.refetchOnWindowFocus, false);
});

test("query retry stops on client errors and permits one retry for transient errors", () => {
  const retry = queryClient.getDefaultOptions().queries?.retry;
  assert.equal(typeof retry, "function");
  if (typeof retry !== "function") return;
  assert.equal(retry(0, new ApiError(401, "Phiên đã hết hạn")), false);
  assert.equal(retry(0, new ApiError(404, "Không tìm thấy")), false);
  assert.equal(retry(0, new ApiError(500, "Lỗi máy chủ")), true);
  assert.equal(retry(0, new TypeError("offline")), true);
  assert.equal(retry(1, new TypeError("offline")), false);
});

test("query execution retries one transient failure, then succeeds", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: 1, retryDelay: 0 } } });
  let calls = 0;
  try {
    const value = await client.fetchQuery({
      queryKey: ["retry-fixture"],
      queryFn: () => {
        if (++calls === 1) throw new TypeError("temporary network failure");
        return "ok";
      },
    });
    assert.equal(value, "ok");
    assert.equal(calls, 2);
  } finally {
    client.clear();
  }
});

test("query cache clear removes data and errors between application sessions", async () => {
  await queryClient.fetchQuery({ queryKey: ["session-data"], queryFn: async () => "private" });
  assert.equal(queryClient.getQueryData(["session-data"]), "private");
  queryClient.clear();
  assert.equal(queryClient.getQueryData(["session-data"]), undefined);
});
