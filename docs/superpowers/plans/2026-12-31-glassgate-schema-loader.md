# Glassgate Schema Loader Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Glassgate settings schema register reliably in DSH despite the synchronous ESM race.

**Architecture:** Keep Schemastery as an optional peer. Resolve its package manifest from the DSH installation first, then the plugin profile, and asynchronously import the manifest's ESM entry. If neither copy exists, keep exporting `Config` as `undefined` so the plugin still loads.

**Tech Stack:** TypeScript/ESM, Node 24, built-in `node:test`, tsdown.

**Spec:** `docs/superpowers/specs/2026-12-31-glassgate-schema-loader-design.md`

## Global Constraints

- `@deepseek-ai/schemastery` stays an optional peer; do not add it to dependencies.
- Keep package engine values `node >=24.22.3` and `dsh >=0.3.0-rc.4`.
- Keep the current `Config` schema fields; if Schemastery is missing, the plugin still loads with defaults.
- Do not change UI ready/disabled behavior or mutate the installed profile package.
- DSH imports plugin modules asynchronously and waits for module evaluation.

## Review Focus

- CJS entry throws `ERR_REQUIRE_ESM_RACE_CONDITION` while ESM entry is usable: test the ESM-entry selection in Task 1.
- DSH installation has Schemastery but profile does not: preserve the existing host-copy test in Task 1.
- Profile has Schemastery but `DSH_INSTALL_DIR` is absent: keep resolving the package from the plugin's profile path in Task 1.
- Neither location has Schemastery: preserve the existing optional-peer test and `Config === undefined` behavior in Task 1.
- The host ESM entry rejects while the profile copy is usable: Task 1 checks that the loader continues to the profile anchor.

---

### Task 1: Load Schemastery through its ESM entry

**Files:**
- Modify: `src/gateway/config.ts`
- Modify: `test/optional-peers.test.ts`

**Interfaces:**
- `loadSchemaFactory(): Promise<SchemaFactory | undefined>` remains internal to `src/gateway/config.ts`.
- `Config` remains exported as `ConfigSchema | undefined`; module evaluation awaits the schema-factory lookup before creating it.

- [x] **Step 1: Add deterministic ESM-loading regression tests**

In `test/optional-peers.test.ts`, create temporary Schemastery packages whose `require` export throws an error with code `ERR_REQUIRE_ESM_RACE_CONDITION` and whose `import` export re-exports the real dev-dependency ESM factory. In fresh child processes, assert that `Config` exists and `JSON.stringify(Config.toJSON())` includes `composer` for a host-only package with `DSH_INSTALL_DIR` set and for a profile-only package with it explicitly absent. Add a third case where the host ESM entry rejects but the profile ESM entry works; assert that the loader reaches the profile copy. Keep the existing test for both peers missing.

- [x] **Step 2: Run the new test and confirm it fails before the fix**

Run: `node --test --test-timeout=120000 --test-name-pattern="ESM loading" test/optional-peers.test.ts`

Expected: FAIL because the current synchronous `require` path throws and `Config` is undefined.

- [x] **Step 3: Implement asynchronous ESM loading**

Change `loadSchemaFactory` to resolve `@deepseek-ai/schemastery/package.json` from each existing anchor, read its `exports["."].import` entry, and `await import()` that ESM file URL. Catch resolution/import failures and continue to the next anchor. Change the top-level schema-factory initialization to `await loadSchemaFactory()`.

- [x] **Step 4: Run focused optional-peer tests**

Run: `node --test --test-timeout=120000 test/optional-peers.test.ts`

Expected: PASS, including the new race test, existing host-only peer test, and missing-peer graceful-load test.

- [x] **Step 5: Run full verification**

Run: `npm test`, `npm run typecheck`, and `npm run build`.

Expected: all commands exit 0; the package still exports `Config` with the complete schema and the optional-peer behavior is unchanged.

- [x] **Step 6: Review the diff**

Confirm the implementation, tests, and release metadata diff; confirm there is no new dependency or profile-package change.

### Task 2: Serialize the gateway test suite and prepare 1.0.9 release metadata

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `CHANGELOG.md`

- [x] Set `test:gateway` to `--test-concurrency=1` so the timing-sensitive linear-time test is not run concurrently with the rest of the gateway suite.
- [x] Bump package and lockfile versions to `1.0.9`; align the root lockfile DSH engine range with `package.json` (`>=0.3.0-rc.4`).
- [x] Add the 1.0.9 changelog entry and rerun `npm test`, typecheck, build, `git diff --check`, and release metadata consistency assertions.

**Post-release check:** after the user updates Glassgate to 1.0.9, verify DSH `Config.listConfigs` reports `schema` and the settings page displays the gateway options.
