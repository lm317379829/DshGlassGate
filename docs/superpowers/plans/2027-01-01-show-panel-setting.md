# Show-panel 设置修复实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 让会话「隐私保护」标签页受 `showPanel` 设置控制，并在运行中跟随开关变化。

**Architecture:** 在合并客户端的 `conversation.view` 注册外围调用现有 `watchShowPanel`；开启时注册、关闭时调用注册 disposer。测试直接验证槽注册与撤销，不复制 watcher 判定逻辑。

**Tech Stack:** TypeScript、Node.js test runner (`node --test`)、现有 `test/card.test.ts`。

**Spec:** `docs/superpowers/specs/2027-01-01-show-panel-setting-design.md`

## Global Constraints

- 复用现有 `watchShowPanel`，不另写状态优先级/轮询逻辑。
- 默认关闭；不改标签内容、顺序或统计卡行为。
- 先观察回归测试按预期失败，再改生产代码。

## Review Focus

- 初始关闭不能注册标签 —— 测试验证 host 报告 `showPanel: false` 后无 `conversation.view` 注册。
- 开启后要注册且关闭后撤销 —— 测试验证切换 `false → true → false` 时注册/撤销次数与标签 id。
- 插件卸载后停止监听并清理已注册视图 —— 测试验证 disposer 清理（结合 watcher 的 stop 清理）。

---

### Task 1: 接通标签页开关并加回归测试

**Files:**
- Modify: `src/client/index.ts`
- Modify: `test/card.test.ts`

**Interfaces:**
- Consumes: `watchShowPanel(ctx: ClientCtx, onChange: (on: boolean) => void, forms?: Store<ConfigForms | undefined>): () => void` from `src/gateway/client/panelConfig.ts`。
- Consumes: `registerPanelView(ctx: ClientCtx, t: T): (() => void) | undefined` from `src/gateway/client/sidebar.ts`。

- [ ] **Step 1: Write failing integration regression test**
  - 在 `test/card.test.ts` 加测试，构造假的客户端 context、slots 与 RPC `overview.showPanel`；初始 `false` 时确认未注册，切为 `true` 并触发 watcher 复核后确认以 `glassbox-privacy` 注册，切回 `false` 后确认注册 disposer 被调用。
  - 用真实的 `watchShowPanel` 与 `registerPanelView`，仅 stub 槽/RPC 边界；避免 mock 被测行为。
- [ ] **Step 2: Run the focused test and verify expected failure**
  - Run: `node --test --test-concurrency=1 --test-timeout=120000 test/card.test.ts`
  - Expected: 新测试失败，指出合并入口当前没有依据 `showPanel` 注册/撤销标签页。
- [ ] **Step 3: Connect watcher to registration in `src/client/index.ts`**
  - 在主客户端 effect 内加入 `watchShowPanel` 与 `registerPanelView`；只在 `onChange(true)` 时注册，只在 `false` 时调用并清空已保存 disposer；将 watcher stop 和已注册 disposer 一并挂到 effect cleanup。
  - 不保留现有无条件 `conversation.view` 注册，且不改其他槽。
- [ ] **Step 4: Run focused and full verification**
  - Run focused: `node --test --test-concurrency=1 --test-timeout=120000 test/card.test.ts`；Expected: PASS。
  - Run suite: `npm test`；Expected: `test:box` 与 `test:gateway` 均通过。
  - Run types: `npm run typecheck`；Expected: 三个 TypeScript 配置均通过。
- [ ] **Step 5: Review diff**
  - 确认仅修改上述测试与入口，且无重复标签注册、无 watcher/disposer 泄漏。
