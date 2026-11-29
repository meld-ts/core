# skills/meld-ts-core/SKILL.md 改造

- 日期：2026-11-29
- 状态：已实施（commit 同步改造，SKILL.md 470 → 131 行）
- 范围：重写 `skills/meld-ts-core/SKILL.md`（470 行 → 约 150 行）
- 排除：包内 `.d.ts` / JSDoc / typedoc 站点内容（它们是 API 细节的 SSOT，SKILL.md 不复制）
- 关联：`docs/doc-content-conventions.md` 第 4 条（改造依据）；`docs/a11y.md`（a11y 5 条规则的原文）
- 前置：无

## 1. 背景

现状 SKILL.md 全面违反 doc-content-conventions 第 4 条：

| 约定 | 现状违反 |
|------|---------|
| description 写「什么时候该用」 | 列功能清单 |
| 不抄签名、参数表、类型定义 | 通篇导出签名表格 |
| 不写会过期的数字 | 写死 4 个 lint 版本号、127 roles |
| a11y 只放 5 条简版 + 链接 | a11y 约 70 行，含探测细节与 grep 命令 |
| 用英文写 | 结尾「项目接入」一节是中文 |

## 2. 第一原则：读者是 AI

本次讨论确立的原则。SKILL.md 的读者是**使用方项目里的 AI**，不是人。推论：

1. **需求→导出的映射**是 AI 的检索结构：AI 带着任务来（「判断一个值」/「给请求加超时」），要反向找到 API。不是导出清单。
2. **坑点是核心价值**：看 `.d.ts` 看不出来或容易误读的行为（`arrayGuard([])` → true、emit never throws）。签名不用抄，坑要写。
3. **`.d.ts` 路径是「细节去哪读」的答案**：AI 拿到 `node_modules/@meld-ts/core/dist/timer.d.ts` 直接读文件，签名 + JSDoc 全在。不依赖网络。
4. **示例少而精**：AI 照模式写代码，一个有信息量的示例（如 StatefulRpc 的事件配置）胜过三张表。
5. **精练即成本**：SKILL.md 每次加载都占使用方 AI 的上下文 token，短是硬指标。

## 3. 新结构

```
frontmatter（name 不变；description 改为触发时机）
├─ What is @meld-ts/core（≤5 行：定位、安装、GitHub、typedoc 站点[给人]、.d.ts 指引[给 AI]）
├─ main entry（类型 + guards + base）
├─ /timer
├─ /singleton
├─ /path
├─ /traits
├─ /events
├─ /async
└─ /a11y（5 条规则英文简版）
```

每节固定回答四件事：**管什么 → 什么需求用什么 → 坑在哪 → 细节去哪读**（.d.ts 路径）。

frontmatter description：

> Use when writing code that imports @meld-ts/core — which subpath serves which need, and behaviors that are easy to get wrong. Full signatures live in the package .d.ts files.

## 4. 各节内容取舍

「细节去哪读」的 .d.ts 路径按 package.json exports 推（`dist/timer.d.ts`、`dist/a11y/index.d.ts` 等）。

| 节 | 保留的坑点/契约（均为 .d.ts 看不出或易误读） |
|----|---------------------------------------------|
| main entry | `not` 不收窄类型；`arrayGuard` 对空数组返回 true；`isPlainObject` 排除 Date/Map，`isInferObject` 不排；`isPromise` 要求 then+catch 双方法（非 A+ thenable）。需求映射：判值 `is*` / 组合守卫 `and`/`or`/`not` / 数值收口 `limit*`、`round10` / 错误消息 `errorMessage` |
| timer | `createTimer` 是唯一入口，mode 选实现；`set` 返回退订函数；同 key 重设覆盖旧计时器；custom mode 自带 set/clear |
| singleton | 三行 + 并发共享同一 Promise 一例 |
| path | `dangerReplace` 每个顶层参数只调一次，内部拆分后的子段不重调；`join` 处理 `.`/`..`，越界 `..` 保留原样 |
| traits | `implTraits` 需 declaration merging + 两条 biome-ignore（说明为什么）；`shouldDebug` 优先级 scope → namespace → `debug` |
| events | **emit never throws**（错误路由到 `onError`）；事件是通知不是拦截器，不 await emit 做分支；`initEventsEmitter` 三分支智能初始化；`createDelegator` 的 `eject` 无需 emitter 引用 |
| async | 错误类 → 抛出者映射（4 个，一行一个）；`createPending`（HMR 友好）vs 全局 `pending`（测试 afterEach 要 `clearPendingRegistry`）；`retry` vs `retryFn`（后者收 `RetryFnParams`，可做退避）；StatefulRpc：同 key 共享 settle、timeout 整 key 拒绝（含未超时任务）、先 resolve 后发事件 |
| a11y | 5 条规则**英文简版**（译自 `docs/a11y.md`）；多 lint 传数组（合并语义 required=union / supported=intersection）；无默认实例，每项目唯一配置点 `src/a11y.ts`；probe CLI 一行（`bunx --package @meld-ts/core meld-ts a11y probe`，bin 仅 Bun） |

删除：签名表格、类型定义列表、lint 版本号、role 数量、grep CI 命令（完整版在 `docs/a11y.md`）。

## 5. 链接策略（裁决记录）

1. **不写 typedoc 模块页 URL**（2026-11-29 裁决，反转自「写死」的初判）：AI 读者不 fetch 网页；typedoc 是给人的。站点链接只放开头一处。
2. ~~**`.d.ts` 相对路径是每节「细节去哪读」的答案**：AI 直接读文件，无网络依赖。~~（2026-11-29 改：发布 `src/` 后 Details 全部改指源码——JSDoc 完整、实现可见、转发入口显式指向实体文件，优于 `.d.ts`；events 声明被 async 公开 API 共享导致的壳文件问题随之对读者消解）
3. **绝对链接只用于指路本仓文档**：a11y 完整说明 → `https://github.com/meld-ts/core/blob/main/docs/a11y.md`（使用方项目里没有本仓 `docs/`）。

## 6. 验收标准

1. 无签名表格、无参数表、无类型定义列表
2. 无会过期的数字（lint 版本、role 数量、导出个数）
3. 全英文，含 a11y 5 条
4. 每节回答四件事：管什么 / 什么需求用什么 / 坑在哪 / 细节去哪读
5. 链接：开头 typedoc 一处；a11y 一条 GitHub 绝对链接；其余节给 `node_modules` 下 `.d.ts` 路径
6. 120–180 行
7. a11y 5 条英文简版语义忠实于 `docs/a11y.md` §规则
8. `bun run lint`、`bun run ts-check` 不回归（纯文档改动，应零影响）

## 7. 后续裁决（2026-11-29）：发布 `src/` 与 `skills/`，Details 改指源码

### 7.1 发布内容

`package.json` 的 `files` 增加 `./src`、`./skills`。`npm pack` 实测：包体 485K（unpacked 2.5M / 156 个文件）；`src/` 800K（含 29 个测试文件——对 AI 读者是活用例，随包分发），`skills/meld-ts-core/SKILL.md` 8.2K。

### 7.2 skills 目录的 npm 分发约定（查证记录）

2026 年生态已收敛，四方一致（agentskills.io 规范、antfu skills-npm 提案、pnpm 官方文档、agentskills-CLI）：

- **目录布局**：`skills/<skill-name>/SKILL.md`，每 skill 一个子目录；skill 目录内可有 `scripts/`、`references/`、`assets/` 等可选资源。
- **发现路径**（skills CLI 的 `experimental_sync` 扫描）：`node_modules/<pkg>/SKILL.md`（包本身是单个 skill）、`node_modules/<pkg>/skills/*/SKILL.md`、`dist/skills/*/SKILL.md`、`.agents/skills/*/SKILL.md`。
- **frontmatter 规范**（agentskills.io）：`name` 必填，1–64 字符，小写字母数字与连字符，**必须与父目录名一致**；`description` 必填，≤1024 字符；可选 `license`、`compatibility`、`metadata`、`allowed-tools`（实验性）。
- **package.json 注册**：无标准声明字段，`files` 包含 `skills` 即完成注册。可选字段两条路均不适用：顶层 `skills` 字段（antfu 提案）用于策展**远程 git 源**的 skills（skills pack 模式，自带 skill 的包不用）；`agents.skills`（skill-indexer 的声明式发现）非主流。
- **消费方**：`npx skills experimental_sync`（skills CLI；skills-npm 正在并入它）、pnpm 原生支持（装包后把 skills 链接进项目 agent 目录）、AgentSkills CLI。
- **本仓现状符合度**：`skills/meld-ts-core/SKILL.md` 布局已符合；frontmatter `name: meld-ts-core` 与父目录名一致；此前缺的只有 `files` 包含，本次补齐。

### 7.3 Details 改指源码

SKILL.md 的 8 处 Details 行从 `node_modules/@meld-ts/core/dist/*.d.ts` 全部改为 `node_modules/@meld-ts/core/src/...`，总则同步改为「read the source of the installed package」。理由：

- 源码 JSDoc 完整、实现可见，对 AI 读者的价值高于 `.d.ts`（后者是生成物，注释经压缩）。
- 转发入口（如 `src/traits/index.ts`）的 `export * from './implTraits'` 显式指向实体文件，AI 顺藤摸瓜零成本；而 dist 的声明被 hash chunk 化（`index-Dbmy9AkE.d.ts`），文件名不可预测。
- **连带消解 events 壳文件问题**：`src/events/index.ts` 是完整源文件，SKILL.md 不再指向 dist 后，壳文件对读者不复存在。已验证的 dist 双构建修整（DTS-only + `codeSplitting: false`，events 声明可 202 行自包含、JS 活产物 byte 级不变）**搁置**，等有真实诉求再议。
