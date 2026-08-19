# FridgePolice

FridgePolice is a small React prototype for managing shared-fridge food fairly when real roommate behaviour breaks the happy path.

## Run locally

```bash
pnpm install
pnpm dev
```

## Challenge coverage

The app demonstrates four operational safeguards: it prevents double allocation of a last portion, expires approved food when it spoils, distinguishes identical food by immutable item ID, and reconciles digital inventory with the physical fridge. See [Changes.md](./Changes.md) for the implementation reasoning and assumptions.
