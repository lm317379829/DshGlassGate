# Glassgate 配置 Schema 加载修复设计

## 意图与成功标准

修复 Glassgate 1.0.8 的设置页缺项。已确认 live 进程同步 `createRequire()` 抛出 `ERR_REQUIRE_ESM_RACE_CONDITION`；错误被吞掉后，`Config` 变成 `undefined`，DSH 因此报告 schema `absent`。成功标准是插件仍可在可选依赖缺失时启动；依赖存在时，`Config` 正常注册并让设置页可用。

## 目标与非目标

- 目标：异步加载 Schemastery 的 ESM 入口；保留宿主优先、profile 回退和缺失依赖时的降级；增加回归测试。
- 非目标：不把 Schemastery 改为必选依赖；不改设置页的 ready/disabled 语义；不再修改 profile 安装包。

## 方案与决定

- 采用：异步 ESM `import()`，在导出 `Config` 前等待加载完成；保留可选依赖缺失时的 `undefined` 降级。
- 不采用：同步 `require()` 重试，因为 race 可再次发生；静态导入，因为缺少可选依赖时会使整个插件加载失败。
- 用户已同意按异步方案实施（m01165）。

## 约束与验证

DSH Loader 以异步 `import()` 加载插件，因此可等待 top-level await。保持 package engine `node >=24.22.3`、`dsh >=0.3.0-rc.4`，且不增加依赖。测试、类型检查和构建通过后，需在 DSH 重载/重启验证 `Config.listConfigs` 从 `absent` 变为 `schema`。
