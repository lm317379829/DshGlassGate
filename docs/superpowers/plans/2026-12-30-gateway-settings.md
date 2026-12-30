# Live gateway settings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restore editable gateway settings and a working plugin-manager configuration page.

**Architecture:** Restore the existing volatile schema at plugin import, then let both pages follow the same DSH form. Never infer real values from fallback defaults while disconnected.

**Tech Stack:** TypeScript, Node 24, React, Vitest, Cordis, Schemastery, DSH 0.4.0-rc.1.

**Spec:** `docs/superpowers/specs/2026-12-30-gateway-settings-design.md`

## Global Constraints

Keep optional peers, live writes, risk prompts, read-only mode and pre-send controls. No manual profile patches, no upstream publish. Use the DSH plugin manager for application.

## Review Focus

- Missing profile peer, valid DSH installation: live Config available.
- Missing installation and peer: gateway still loads.
- Unavailable or pending form: no false switch state or partial record-mode write.
- Ready but read-only: accurate state, no writes.
- Reconnecting: saved values and revision-aware changes work on both pages.

---

### Task 1: Host schema recovery

**Files:** `src/gateway/config.ts`, `test/optional-peers.test.ts`.

**Interfaces:** consume `DSH_INSTALL_DIR` and the optional peer; preserve `Config: ConfigSchema | undefined` and `resolveConfig`.

- [ ] Test an isolated copy with only an installation anchor: `assert.deepEqual(seen, { restoreLog: true, keepDays: 7, composer: false })`. Keep the separate no-host assertion `assert.equal(seen.schema, true)` with the anchor cleared.
- [ ] Run `node --test test/optional-peers.test.ts`; expect missing schema in the host-only case.
- [ ] Implement `loadSchemaFactory(): SchemaFactory | undefined` with an absolute installation anchor and ordinary plugin fallback. Confirm the real loader exposes volatile fields before relying on this fix.
- [ ] Repeat the test; expect all pass. Commit the host change with its tests.

### Task 2: Render only confirmed values

**Files:** `src/client/ui/SettingsSection.tsx`, `src/gateway/client/ConfigSection.ts`, `src/gateway/client/useGatewayConfig.ts`, `tests/client/settings-gateway-merge.test.tsx`.

**Interfaces:** consume the existing `RowForm` and mirror; preserve `useGatewayConfig(ctx: ClientCtx, t: T, handed?: RowForm): GatewayConfig`.

- [ ] Test disconnected and loading forms with `expect(screen.queryByLabelText('cfg.f.restoreLog')).toBeNull()` and a visible status. Check no combined record edit is possible. Rerender ready and read-only forms: `expect(restore.checked).toBe(true)`; `expect(restore.disabled).toBe(true)` only for read-only. On writable change assert the saved path and revision.
- [ ] Run `npm run test:box -- tests/client/settings-gateway-merge.test.tsx`; expect the disconnected-state assertions to fail.
- [ ] Gate gateway controls and shared record-mode edits on confirmed values, retaining usable pre-send controls. Reuse `cfg.loading` and `cfg.unavailable` in both views. Check the actual manager slots and correct discovery if needed.
- [ ] Repeat focused tests; expect all pass. Commit UI changes with tests.

### Acceptance

- [ ] Run `npm test`, `npm run typecheck`, `npm run build`, review the diff, pack a local tarball. Check its loader against DSH and inspect the installed version before replacement.
- [ ] Apply via plugin manager and follow its application status. Verify live schema, both settings views, and an immediately reversed non-destructive edit when safe. Confirm the three saved values in the spec. Report any restart or verification gap explicitly.
