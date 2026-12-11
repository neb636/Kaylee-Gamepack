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
