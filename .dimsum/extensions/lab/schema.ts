// Tiny hand-written Standard Schema validators (https://standardschema.dev), so the lab extension needs no package.
// Each one checks a value and also describes itself as JSON Schema (`~standard.jsonSchema.input`), which DimSum shows
// to agents for commands registered with `agents: true`.
import type { StandardSchemaV1 } from "@dimsum/sdk";

type Issue = StandardSchemaV1.Issue;
type Json = Record<string, unknown>;

export interface Schema<T> extends StandardSchemaV1<unknown, T> {
  readonly "~standard": StandardSchemaV1.Props<unknown, T> & { readonly jsonSchema: { input(options?: { target?: string }): Json } };
  /** Used by `object` to tell an optional field from a required one. */
  readonly optional?: true;
}

type Check<T> = (value: unknown, path: PropertyKey[]) => { value: T } | { issues: Issue[] };

function schema<T>(check: Check<T>, json: Json, optional?: true): Schema<T> & { check: Check<T> } {
  return {
    check,
    ...(optional ? { optional } : {}),
    "~standard": {
      version: 1,
      vendor: "kaylee-lab",
      validate: (value) => check(value, []),
      jsonSchema: { input: () => json },
    },
  };
}

const fail = (path: PropertyKey[], message: string) => ({ issues: [{ message, path }] });

export function string(options: { maxLength?: number; test?: (value: string) => boolean; description?: string } = {}) {
  return schema<string>((value, path) => {
    if (typeof value !== "string") return fail(path, "Expected a string.");
    if (options.maxLength !== undefined && value.length > options.maxLength) return fail(path, `At most ${options.maxLength} characters.`);
    if (options.test && !options.test(value)) return fail(path, options.description ?? "Not allowed.");
    return { value };
  }, { type: "string", ...(options.maxLength ? { maxLength: options.maxLength } : {}), ...(options.description ? { description: options.description } : {}) });
}

/** A finite number (no NaN or Infinity, which JSON can't carry anyway). */
export function number(options: { description?: string } = {}) {
  return schema<number>((value, path) => typeof value === "number" && Number.isFinite(value) ? { value } : fail(path, "Expected a finite number."),
    { type: "number", ...(options.description ? { description: options.description } : {}) });
}

/** A list of `inner`, at least one and at most `maxItems`. */
export function array<T>(inner: Schema<T> & { check: Check<T> }, options: { maxItems: number }) {
  return schema<T[]>((value, path) => {
    if (!Array.isArray(value)) return fail(path, "Expected a list.");
    if (value.length < 1 || value.length > options.maxItems) return fail(path, `Between 1 and ${options.maxItems} items.`);
    const out: T[] = [];
    const issues: Issue[] = [];
    value.forEach((item, i) => {
      const result = inner.check(item, [...path, i]);
      if ("issues" in result) issues.push(...result.issues);
      else out.push(result.value);
    });
    return issues.length ? { issues } : { value: out };
  }, { type: "array", items: inner["~standard"].jsonSchema.input(), minItems: 1, maxItems: options.maxItems });
}

export function literal<const T extends string>(...choices: readonly T[]) {
  return schema<T>((value, path) => (choices as readonly unknown[]).includes(value) ? { value: value as T } : fail(path, `One of ${choices.join(", ")}.`),
    { type: "string", enum: [...choices] });
}

type Unwrap<S> = S extends Schema<infer T> ? T : never;
type Shape = Record<string, Schema<unknown> & { check: Check<unknown> }>;
type Out<S extends Shape> =
  { [K in keyof S as S[K] extends { optional: true } ? never : K]: Unwrap<S[K]> } &
  { [K in keyof S as S[K] extends { optional: true } ? K : never]?: Unwrap<S[K]> };

export function optional<T>(inner: Schema<T> & { check: Check<T> }) {
  return schema<T | undefined>((value, path) => value === undefined ? { value: undefined } : inner.check(value, path),
    inner["~standard"].jsonSchema.input(), true) as Schema<T | undefined> & { check: Check<T | undefined>; optional: true };
}

/** A plain object with exactly these fields (unknown fields are dropped, not kept). */
export function object<S extends Shape>(shape: S) {
  const required = Object.entries(shape).filter(([, field]) => !field.optional).map(([key]) => key);
  return schema<Out<S>>((value, path) => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return fail(path, "Expected an object.");
    const out: Record<string, unknown> = {};
    const issues: Issue[] = [];
    for (const [key, field] of Object.entries(shape)) {
      const result = field.check((value as Record<string, unknown>)[key], [...path, key]);
      if ("issues" in result) issues.push(...result.issues);
      else if (result.value !== undefined) out[key] = result.value;
    }
    return issues.length ? { issues } : { value: out as Out<S> };
  }, {
    type: "object",
    properties: Object.fromEntries(Object.entries(shape).map(([key, field]) => [key, field["~standard"].jsonSchema.input()])),
    ...(required.length ? { required } : {}),
  });
}

/** `inner`, or null (a lever taken out). */
export function nullable<T>(inner: Schema<T> & { check: Check<T> }) {
  const json = inner["~standard"].jsonSchema.input();
  return schema<T | null>((value, path) => value === null ? { value: null } : inner.check(value, path),
    { anyOf: [json, { type: "null" }] });
}

/** A number between `min` and `max`. */
export function range(min: number, max: number, options: { description?: string } = {}) {
  return schema<number>((value, path) => typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? { value } : fail(path, `A number from ${min} to ${max}.`),
    { type: "number", minimum: min, maximum: max, ...(options.description ? { description: options.description } : {}) });
}

/** Bytes from the page (a `Uint8Array`, which the bridge carries as it is), checked by `test` (a PNG's signature). */
export function bytes(options: { test: (value: Uint8Array) => boolean; description: string }) {
  return schema<Uint8Array>((value, path) => value instanceof Uint8Array && options.test(value) ? { value } : fail(path, options.description),
    { type: "object", description: options.description });
}

/** `true` or `false`. */
export function boolean(options: { description?: string } = {}) {
  return schema<boolean>((value, path) => typeof value === "boolean" ? { value } : fail(path, "Expected true or false."),
    { type: "boolean", ...(options.description ? { description: options.description } : {}) });
}
