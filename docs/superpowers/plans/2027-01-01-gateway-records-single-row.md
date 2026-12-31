# Gateway records single-row mobile implementation plan

> **For agentic workers:** Use `subagent-driven-development` to execute this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Keep all five Gateway Records event filters on one row on portrait phones while confining horizontal overflow to the filter area.

**Architecture:** Preserve the host `SegmentedControl` equal-column grid and sliding indicator. At narrow available width, constrain and horizontally scroll only `.pgw-recs__controls`; keep the inner host tablist at its intrinsic width. Do not wrap tabs, hide the indicator, shrink labels, or alter keyboard focus styling.

**Tech Stack:** TypeScript, CSS, Vitest, JSDOM/CSSOM, standalone HTML preview.

**Spec:** `docs/superpowers/specs/2027-01-01-gateway-records-single-row-design.md`

## Global Constraints
- Keep all five filters in one row at their existing size; only `.pgw-recs__controls` may scroll horizontally.
- Preserve the host tablist's grid/indicator/focus behavior.
- Do not edit the installed DSH profile or publish another package without an explicit request.

## Review Focus
- Narrow card: scroll is contained in `.pgw-recs__controls`; tablist retains intrinsic width and all five labels. Test bounded overflow and child sizing.
- Indicator geometry: no narrow overrides hide the indicator or replace selected styling. Test the direct indicator and selected tab receive no mobile declarations.
- Keyboard and other UI: focus and typography remain host-owned; a tablist outside the controls is unaffected. Test no `outline`/font overrides and a sibling fixture exclusion.

---

### Task 1: Preserve the host's single-row Gateway Records filters

**Files:**
- Modify: `tests/client/gateway-records-layout.test.ts`
- Modify: `src/gateway/client/styles.ts`
- Create: `D:/Backup/我的文档/deepseek-harness/default-workspace/临时文件/20270101-gateway-records-single-row-preview.html`
- Update: `docs/superpowers/plans/2027-01-01-gateway-records-single-row.md`

**Interfaces:**
- Consumes: host `SegmentedControl` root is a `[role="tablist"]` with first child `[aria-hidden="true"]` and five `[role="tab"]` buttons; the records controls wrapper is `.pgw-recs__controls`.
- Produces: a narrow container-query rule that bounds and scrolls the wrapper without changing host tablist layout or indicator styling.

- [x] **Step 1: Write failing CSSOM assertions**
  - Assert `.pgw-recs__controls` has `min-width: 0`, `max-width: 100%`, and `overflow-x: auto` under the 430px `pgw-records` container rule.
  - Assert the direct tablist has `min-width: max-content`; no narrow rule changes its display/grid, hides the direct indicator, or adds selected-tab background, typography, size, or outline overrides.
  - Include a tablist outside `.pgw-recs__controls` and assert it matches no narrow rule.
- [x] **Step 2: Run targeted test and verify RED**
  - Run `npm exec vitest run tests/client/gateway-records-layout.test.ts`.
  - Expected: fail because wrapper horizontal overflow is not yet constrained.
- [x] **Step 3: Implement only the wrapper scroll rules**
  - Keep the existing `pgw-records` container query, set local wrapper overflow, and retain the tablist's intrinsic width; remove the old wrap/indicator-hide/active-tab replacement rules.
- [x] **Step 4: Run targeted and full verification**
  - Run the targeted test, `npm test`, `npm run typecheck`, `npm run build`, and `git diff --check`.
  - Restore generated tracked `lib/client.js` and `lib/index.js` after build.
- [x] **Step 5: Deliver a faithful temporary preview**
  - Use the exact host primitive geometry/indicator/focus rules and Gateway labels; show `记录`, the one-row filter control, and `匹配 0 条请求`. Do not add a visible `只看` label. Report browser-render verification limits if a browser cannot be opened.

## Verification record
- RED: targeted test failed because `overflow-x` was empty; GREEN: same test passed 1/1 after adding wrapper scroll and intrinsic tablist sizing.
- Full verification: `npm test` 731/731; `npm run typecheck` passed all three TypeScript projects; `npm run build` passed and generated tracked bundles were restored; `git diff --check` passed.
- Preview: built from the installed host primitive's geometry, selected `异常` to match the screenshot, and includes all five labels and `匹配 0 条请求`. Browser-render inspection was unavailable; the preview is supplied for user inspection.

---

### Task 2: Release Glassgate 1.0.12

**Authorization:** User selected “推送 main 并发布 npm” in the execution-scope question after reviewing the interactive preview.

**Files:**
- Modify: `package.json` (version only: `1.0.11` → `1.0.12`)
- Modify: `package-lock.json` (root and lock version fields: `1.0.11` → `1.0.12`; preserve `engines.dsh >=0.3.0-rc.4` and `engines.node >=24.22.3`)
- Modify: `CHANGELOG.md` (add 1.0.12 entry for single-row, horizontally scrollable mobile Gateway Records filters)
- Include in the release commit: `src/gateway/client/styles.ts`, `tests/client/gateway-records-layout.test.ts`, the design spec, and this plan.

**Interfaces:**
- Consumes: Task 1 source and CSSOM regression test.
- Produces: public package `@lm317379829/dsh-glassgate@1.0.12`, release tag `v1.0.12`, and GitHub main commit.

- [x] **Step 1: Prepare release metadata**
  - Confirm `1.0.12` is absent from npmjs and the remote `main` remains at base `92a4c53cdc5a19dde532d77fd784ab9fde9541f3`.
  - Update package/lock versions and add the changelog entry; keep the lockfile's DSH/Node engine constraints aligned with `package.json`.
- [x] **Step 2: Verify the release tree**
  - Run `npm test`, `npm run typecheck`, `npm run build`, `npm pack --dry-run --json`, and `git diff --check`.
  - Confirm the packed artifact includes generated `lib/client.js` containing the narrow scroll rules; restore tracked build outputs after inspection.
- [x] **Step 3: Review and commit**
  - Request fresh review of the complete base-to-release diff; fix Critical/Important findings and record Minor findings.
  - Commit the source, tests, spec/plan, changelog, and version metadata together as `release: prepare Glassgate 1.0.12`.
- [ ] **Step 4: Push and publish**
  - Create annotated tag `v1.0.12`; atomically push the commit to `origin/main` and the tag.
  - Verify main CI and the release workflow succeed; verify GitHub Release and npmjs registry show `@lm317379829/dsh-glassgate@1.0.12`.
  - Do not change the installed DSH profile.
