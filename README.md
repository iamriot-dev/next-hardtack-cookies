# Next Hardtack Cookies

A library to make your Next.js cookies typesafe

## Installation

```bash
npm install next-hardtack-cookies
# or
yarn add next-hardtack-cookies
# or
pnpm add next-hardtack-cookies
```

## Usage

### Setup With Zod

```ts
import { createHardtacksZod } from "next-hardtack-cookies/zod";

const hardtacks = createHardtacksZod({
  name: z.string(),
  age: z.coerce.number(),
  date: z.codec(z.number(), z.date(), {
    decode: (value) => new Date(value),
    encode: (value) => value.getTime(),
  }),
});
```

### Setup With Standard Schema

```ts
import { createHardtacksStandard } from "next-hardtack-cookies/standard-schema";

const hardtacks = createHardtacksStandard({
  name: string(),
  age: {
    read: stringToNumber(),
    write: numberToString(),
  },
  date: {
    read: stringToDate(),
    write: dateToString(),
  },
});
```

### Setup With Functions

```ts
import { createHardtacksFn } from "next-hardtack-cookies/fn";

// Errors thrown will be caught when calling `get`, and the fallback (or undefined) will be returned
const hardtacks = createHardtacksFn({
  name: (value: string): string | undefined => {
    if (value == null) return undefined;
    if (typeof value !== "string") throw new Error("Invalid name");
    return value;
  },
  age: {
    read: (value: string): number | undefined => {
      if (value == null) return undefined;
      return parseInt(value, 10);
    },
    write: (value: number): string | undefined => {
      if (value == null) return undefined;
      return value.toString();
    },
  },
  date: {
    read: (value: string): Date | undefined => {
      if (value == null) return undefined;
      return new Date(value);
    },
    write: (value: Date): string | undefined => {
      if (value == null) return undefined;
      return value.toString();
    },
  },
});
```

### Usage

```ts
const name = awaixt hardtacks.name.get("Guest");
const age = await hardtacks.age.get(0);
const date = await hardtacks.date.get();
```
