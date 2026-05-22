import { defineConfig } from "tsdown";

export default defineConfig({
	dts: {
		tsgo: true,
	},
	exports: true,
	entry: ["src/index.ts", "src/fn.ts", "src/zod.ts", "src/standard-schema.ts"],
	// ...config options
});
