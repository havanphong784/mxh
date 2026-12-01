import assert from "node:assert/strict";
import { test } from "node:test";
import { stub } from "./stub.js";

test("partial provider doubles fail when an unconfigured dependency is used", () => {
  interface Provider {
    read(): Promise<{ id: string; secret: string }>;
    write(): void;
  }
  const provider = stub<Provider>({
    async read() {
      return { id: "fixture" };
    },
  });
  assert.throws(() => provider.write(), /Unconfigured test dependency: write/);
});

test("provider doubles preserve configured methods and their original receiver", async () => {
  interface Provider {
    value: string;
    read(): Promise<{ id: string; secret: string }>;
  }
  const provider = stub<Provider>({
    value: "fixture",
    async read() {
      return { id: this.value };
    },
  });
  assert.deepEqual(await provider.read(), { id: "fixture" });
});
