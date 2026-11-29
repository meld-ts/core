# a11y lints 布局改造

- 日期：2026-11-29
- 状态：已实施（AGENTS.md 提法更新走提案 `docs/agents/261129-lints-rename.md`，待用户批准后另行落地）
- 范围：`src/a11y/lints/` 布局、连带更新（脚本、typedoc、测试、夹具、文档）
- 排除：`src/a11y/lints/` 四张表的**内容**（由 `bun run a11y:sync` 生成，数据不变）；lint 数组联合模式（2026-11-29 裁决：维持现状，联合引导与文档不动）
- 关联：`docs/a11y.md`（a11y 用法 SSOT）、`docs/requirements/a11y-design.md`（a11y 设计）、SKILL.md 第二轮 subagent 评估（B1，触发本次改造）
- 前置：无

## 1. 背景

第二轮 subagent 实测发现：a11y 的 per-role 规则数据（required / supported props）在 `node_modules/@meld-ts/core/src/a11y/lints/_<lint>.ts` 生成表里，但 SKILL.md 只给外部 URL 与转发 index.ts，读者走了 5 个文件、约 12 分钟。同时用户裁决：`lints/` 下的 `_` 前缀当初就不该加（AI 强迫症的产物），`src/` 已随包发布，内部文件布局没有隐藏的意义；`builtin.ts` 是仅 23 行的间接层，应并入 `index.ts`。

## 2. 改造一：lints/ 布局

### 现状

- `lints/index.ts`（8 行，纯转发）→ `builtin.ts`（23 行，`A11yBuiltinLints` 接口 + 四张表的 Profile 类型引用）→ 四张生成表 `_eslint.ts` / `_bun.ts` / `_oxlint.ts` / `_biome.ts`（约 1.3 万行，`scripts/a11y-sync.ts` 生成）

### 目标布局

```
src/a11y/lints/
├── index.ts        ← builtin.ts 的内容并入（A11yBuiltinLints），index.ts 直接写实现
├── eslint.ts       ← 去 _ 前缀，内容由 a11y:sync 生成（文件头「生成文件，勿手改」保留）
├── bun.ts
├── oxlint.ts
└── biome.ts
```

### 连锁更新

1. `scripts/a11y-sync.ts`：生成输出路径去 `_` 前缀
2. 所有 `from './lints/_xxx'` 引用点改为新文件名
3. `typedoc.json` 的 `intentionallyNotExported` 四条改路径（`src/a11y/lints/_eslint.ts:EslintA11yProfile` → `src/a11y/lints/eslint.ts:EslintA11yProfile` 等）
4. `builtin.ts` 删除，`A11yBuiltinLints` 移入 `index.ts`，公开路径不变（转发链不动）
5. `bin/a11y-probe` 里引用生成表文件名的测试同步改
6. AGENTS.md a11y 节第 2 条点名的 `src/a11y/lints/_*.ts` 提法更新——按 doc-content-conventions 第 6 条走提案（`docs/agents/261129-lints-rename.md`），修改意见与是否通过由用户填
7. SKILL.md 的 a11y 节补本地查表路径（按命名规则给，不逐个列文件名）

## 3. 实施排期

1. 当前分支 `docs/skill-revamp` 收尾 SKILL.md 修改（B1 的查表路径按**当前真实布局** `lints/_<lint>.ts` 写，保证任何时刻文档为真）
2. 本设计另开 `refactor/lints-layout` 分支实施，落地时同步把 SKILL.md 的查表路径改为新布局

## 4. 验收标准

1. `bun run a11y:sync` 重跑无 diff（生成路径与文件头约定一致）
2. `bun run test:src`、`bun run test:bin`、`bun run lint`、`bun run ts-check`、`bun run doc:check` 全绿
3. SKILL.md 的 a11y 节含本地查表路径（按命名规则给，不逐个列文件名）
4. AGENTS.md 提案归档（`docs/agents/261129-lints-rename.md`，含用户裁决记录）
