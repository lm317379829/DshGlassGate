# Gateway records mobile layout implementation plan

> **Ledger:** Single CSS+test task. No commit/push, publish, profile edits, or package/CHANGELOG/lockfile edits.

**Goal:** At phone widths, make only the gateway records event tablist wrap cleanly and replace the sliding white indicator with a clear active-tab treatment.

**Architecture:** Declare `.pgw-recs__head` as the `pgw-records` inline-size container; it stretches across the records block in both StatsCard placements. At or below 430px of available header width, wrap the event tablist, hide its decorative indicator, and style the selected tab. Wider headers, other tablists, and the upstream `:focus-visible` outline remain unchanged.

**Files:** `tests/client/gateway-records-layout.test.ts`, `src/gateway/client/styles.ts`.

## Steps / ledger
- [x] Inspect actual card placement, selectors, upstream tab structure, and preview. Five equal grid columns fit to the longest label; the white pill is the absolute indicator. The preview wraps against a 430px container, not the viewport.
- [x] Add a real JSDOM/CSSOM regression tied to the gateway records tablist. `npx vitest run tests/client/gateway-records-layout.test.ts` failed as expected: `records rules at 430px of available width: expected undefined to be defined`.
- [x] Add minimal scoped mobile CSS. The targeted test passed (1/1) after reading shorthand values through CSSOM's `getPropertyValue` (iteration lists the expanded longhands).
- [x] `npm test` passed (265 Vitest + 731 gateway tests); `npm run typecheck` and `npm run build` passed. Restored generated tracked `lib/client.js` and `lib/index.js`.
- [x] Self-reviewed selector scope, theme tokens, focus, and the final two code paths; `git diff --check` passed. No release files or profile changes.

## Outcome
- Workspace implementation complete; not committed, pushed, or published. The test verifies the parsed stylesheet and selectors against a DOM fixture, not physical row wrapping; the separate B preview illustrates the latter.
