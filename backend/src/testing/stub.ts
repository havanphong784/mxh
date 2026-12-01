import type { Temporal } from "@js-temporal/polyfill";
import type { PrismaService } from "../prisma/prisma.service.js";

// biome-ignore lint/suspicious/noConfusingVoidType: Command doubles may intentionally omit an unused return value.
type Result<T> = T extends PromiseLike<infer V> ? PromiseLike<Stub<V> | void> : Stub<T> | void;
type Method<Args extends unknown[], Return> = { invoke(...args: Args): Result<Return> }["invoke"];

/** Deliberately partial doubles: methods may ignore results the caller does not use. */
export type Stub<T> = T extends Temporal.Instant
  ? Temporal.Instant | Date | string
  : T extends Date
    ? Date
    : T extends (...args: infer Args) => infer Return
      ? Method<Args, Return>
      : T extends Map<infer Key, infer Value>
        ? Map<Key, Value>
        : T extends readonly (infer Item)[]
          ? Stub<Item>[]
          : T extends object
            ? { [Key in keyof T]?: Stub<T[Key]> }
            : T;

/** Single trust boundary for deliberately partial providers. Missing access fails loudly. */
export function stub<T extends object>(implementation: Stub<T>): T {
  const proxy = new Proxy(implementation as object, {
    get(target, property, receiver) {
      if (!Reflect.has(target, property)) {
        throw new Error(`Unconfigured test dependency: ${String(property)}`);
      }
      return Reflect.get(target, property, receiver);
    },
  });
  return proxy as T;
}

/** Legacy fluent ORM doubles exercise behavior, not Prisma's generic builder API.
 * Keep their deliberately incomplete client at this explicit test-only boundary;
 * query compilation itself is checked with createOrmTestClient, not these doubles.
 */
export function legacyPrisma(fixture: { client: object }): PrismaService {
  if (
    !("orm" in fixture.client) &&
    !("raw" in fixture.client) &&
    !("transaction" in fixture.client)
  )
    throw new Error("ORM fixture must provide orm, raw or transaction");
  return fixture as PrismaService;
}

/** Assert fixture invariants without erasing nullability at the call site. */
export function required<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error("Missing required test fixture value");
  return value;
}
