# lints 生成表文件名去掉 `_` 前缀，AGENTS.md 提法同步

> 背景原因：lints 布局改造（`docs/superpowers/specs/2026-11-29-lints-layout-design.md`）——`_` 前缀当初不该加（`src/` 已随包发布，内部文件布局无隐藏意义），四张表改名 `eslint.ts` / `bun.ts` / `oxlint.ts` / `biome.ts`，`builtin.ts` 并入 `lints/index.ts`
> 提出时间：2026 年 11 月 29 日
> 提出模型：GLM 5.3

《a11y》修改条目 2：

原文：

> 2. [RP] 文件头写着「生成文件，勿手改」的（`*.generated.ts`、`src/a11y/lints/_*.ts`），由 `bun run a11y:sync` 生成。要改就改 `scripts/a11y-sync.ts`，然后重新生成。

改为：

> 2. [RP] 文件头写着「生成文件，勿手改」的（`*.generated.ts`、`src/a11y/lints/{eslint,bun,oxlint,biome}.ts`），由 `bun run a11y:sync` 生成。要改就改 `scripts/a11y-sync.ts`，然后重新生成。

---

修改意见：无
是否通过：通过
