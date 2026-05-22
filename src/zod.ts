import "server-only";

import { cookies } from "next/headers";
import * as z4 from "zod/v4/core";

type CookieConfig = NonNullable<
	Parameters<Awaited<ReturnType<typeof cookies>>["set"]>[2]
>;

export type Hardtack<Schema extends z4.$ZodType> =
	Schema extends z4.$ZodType<infer O>
		? {
				/**
				 * Get the value from the cookie store. Returns undefined if the value is missing or invalid.
				 * @returns {Promise<O | undefined>}
				 */
				get(): Promise<O | undefined>;
				/**
				 * Get the value from the cookie store. Uses the fallback if the value is missing or invalid.
				 * @param {O} fallbackIfMissing Value to return if cookie value is missing.
				 * @returns {Promise<O>}
				 */
				get(fallback: O): Promise<O>;

				/**
				 * Sets the value in the cookie store.
				 * @param {O} value
				 * @param {CookieConfig?} config Optional config to pass to the cookie store. Same types as `next/headers`. Merged with default config if provided.
				 */
				set(value: O, config?: CookieConfig): Promise<void>;

				/**
				 * Checks if the cookie store has the key.
				 * @returns {Promise<boolean>}
				 */
				has(): Promise<boolean>;

				/**
				 * Deletes the key from the cookie store.
				 */
				delete(): Promise<void>;
			}
		: never;
type HardtackInput = Record<string, z4.$ZodType<unknown, string>>;
type HardtackBox<I extends HardtackInput> = {
	[Key in keyof I]: Hardtack<I[Key]>;
};

/**
 * Creates cookie accessors with provided schemas
 * @param {I} input
 * @param {CookieConfig?} defaultCookieConfig Optional default config to pass to the cookie store. Same types as `next/headers`.
 * @param {Encryption?} encryption Optional encryption functions to use. If not provided, the default is to leave the values as-is.
 * @returns {HardtacksBox<I>}
 */
export function createHardtacksZod<I extends HardtackInput>(
	input: I,
	defaultCookieConfig?: CookieConfig,
	encryption?: {
		encrypt: (value: string) => Promise<string> | string;
		decrypt: (value: string) => Promise<string> | string;
	},
): HardtackBox<I> {
	const base: Record<string, Hardtack<z4.$ZodType>> = {};
	const encrypt = encryption?.encrypt ?? ((value: string) => value);
	const decrypt = encryption?.decrypt ?? ((value: string) => value);

	for (const [key, schema] of Object.entries(input)) {
		base[key] = {
			async get(fallback?: unknown) {
				const store = await cookies();

				const unsafeValue = store.get(key)?.value;
				if (unsafeValue == null) return fallback;

				const { success, data } = z4.safeParse(
					schema,
					await decrypt(unsafeValue),
				);
				if (!success) return fallback;

				return data;
			},
			async set(value: unknown, config?: CookieConfig) {
				const store = await cookies();
				const safeValue = z4.encode(schema, value);

				store.set(key, await encrypt(safeValue), {
					...defaultCookieConfig,
					...config,
				});
			},
			async has() {
				const store = await cookies();
				return store.has(key);
			},
			async delete() {
				const store = await cookies();
				store.delete(key);
			},
		};
	}

	return base as HardtackBox<I>;
}
