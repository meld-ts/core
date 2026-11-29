# a11y lints 布局改造与 lint 联合模式处置

- 日期：2026-11-29
- 状态：草案（待用户确认；lint 联合处置需拍板）
- 范围：`src/a11y/lints/` 布局、lint 联合模式的 API/文档处置、连带更新（脚本、typedoc、测试、夹具、文档）
- 排除：`src/a11y/lints/` 四张表的**内容**（由 `bun run a11y:sync` 生成，数据不变）
- 关联：`docs/a11y.md`（a11y 用法 SSOT）、`docs/requirements/a11y-design.md`（a11y 设计）、SKILL.md 第二轮 subagent 评估（B1，触发本次改造）
- 前置：无

## 1. 背景

第二轮 subagent 实测发现：a11y 的 per-role 规则数据（required / supported props）在 `node_modules/@meld-ts/core/src/a11y/lints/_<lint>.ts` 生成表里，但 SKILL.md 只给外部 URL 与转发 index.ts，读者走了 5 个文件、约 12 分钟。同时用户裁决：`lints/` 下的 `_` 前缀当初就不该加（AI 强迫症的产物），`src/` 已随包发布，内部文件布局没有隐藏的意义；`builtin.ts` 是仅 23 行的间接层，应并入 `index.ts`。

另一个裁决：**lint 数组联合（`lint: ['eslint', 'biome']`）是伪需求**——正常项目不会同时跑两种 lint，多 lint 联合模式不应存在或不应被文档引导使用。

历史裁决变更说明：多 lint 联合（required=union / supported=intersection）是本轮之前的裁决（commit 917c683「align multi-lint wording」确立了文档措辞），本次用户推翻：真实使用中不存在「同时跑两种 lint」的需求，联合模式属于为不存在的场景造的机制。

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

## 3. 改造二：lint 联合模式处置（需要用户拍板）

联合模式现存三处：类型机器（`FlattenLint` / `Intersect` / `UnionToIntersection`，`src/a11y/types.ts:74-159`）、夹具（`scripts/tests/a11y/` 下 `lint-union` / `override-union` / `override-union-direct` 三个目录）、文档（`docs/a11y.md`「用项目自己的 lint 配置」一节、SKILL.md a11y 节的多 lint 段落、probe 探测到多 lint 时「list all N」的提示逻辑）。

### 选项 A：API 移除联合（推荐）

`lint` 选项收窄为单个 lint 名。

- 影响：类型机器删掉 `FlattenLint` / `Intersect` 及 `_internal` 的 `UnionToIntersection`；三个 union 夹具删除；相关测试删除或改写；`docs/a11y.md` 多 lint 章节重写为「选项目实际在用的那一个」；SKILL.md a11y 节的多 lint 段落删除；probe 提示逻辑改为「选主用 lint」
- 代价：**类型破坏性变更**——已传数组的使用方编译报错。包版本 1.0.3，使用面极小，破坏窗口可控
- 收益：API 面收窄、类型机器简化约百行、文档不再携带伪需求的解释成本

### 选项 B：API 保留、文档降级

代码不动，SKILL.md / docs/a11y.md / probe 提示全部改为只引导单 lint，联合能力不提不推荐。

- 代价：伪需求机制留在代码里，未来维护继续背着（类型机器、夹具、测试都留着）
- 收益：零破坏

**推荐选项 A**：联合是为不存在的场景造的机制，留着只产生维护成本；1.0.3 的使用面撑得起一次破坏性变更。

## 4. 实施排期

1. 当前分支 `docs/skill-revamp` 收尾 SKILL.md 修改（B1 的 a11y 查表路径措辞按本设计的目标布局写）
2. 本设计另开 `refactor/lints-layout` 分支实施，按上面两个改造走

## 5. 验收标准

1. `bun run a11y:sync` 重跑无 diff（生成路径与文件头约定一致）
2. `bun run test:src`、`bun run test:bin`、`bun run lint`、`bun run ts-check`、`bun run doc:check` 全绿
3. 联合模式处置落地后（若选 A）：`createA11y({ lint: ['eslint', 'biome'] })` 编译报错，错误信息可读；所有 union 夹具与测试清零
4. SKILL.md 与 `docs/a11y.md` 无多 lint 引导残留
5. AGENTS.md 提案归档（`docs/agents/261129-lints-rename.md`，含用户裁决记录）
