# 文档内容约定

**❌ 本文件禁止 AI 直接修改**

标 [RP]（Review Point）的条目是 review 时必查的点

1. `AGENTS.md` 给 AI 读，不是事无巨细的笔记本，补充条款和细节，可以放进 `docs/` 目录下相关的文档。
2. `README.md` 是给用户读的，对每个导出内容都不应该写过细的说明和介绍，应侧重整包的使用说明，细节应该提供 link 指向 `docs/` 目录下相关的文档。
3. `CONTRIBUTING.md` 是一个开发指引，但不宜给太多太具体的约束。
4. `skills/meld-ts-core/SKILL.md` 是写给「在别的项目里用 @meld-ts/core 的 AI」看的，用英文写：
    - frontmatter 的 `description` 写什么时候该用这个 skill（比如 "Use when writing code that imports @meld-ts/core."），不要列功能清单。
    - 不抄签名、参数表和类型定义。这些在包里的 `.d.ts` 和 JSDoc 里，也在 typedoc 站点上，SKILL.md 只写去哪里看。
    - 只写看 `.d.ts` 看不出来的东西：每个子路径管什么、什么需求用哪个导出、哪些行为容易用错。
    - 不写会过期的数字：lint 版本、role 数量、导出个数。
    - 链接用 GitHub 或 typedoc 站点的绝对地址：使用方的项目里没有本仓库的 `docs/`。
    - a11y 只放 5 条规则的简版，完整说明链接到 GitHub 上的 `docs/a11y.md`。
5. [RP] review 时检查 `AGENTS.md`、`README.md`、`CONTRIBUTING.md`、`skills/` 下的 SKILL.md，以及它们指向的 `docs/` 文档，有没有和代码对不上的地方。……
6. 想给 `AGENTS.md` 加、改或删内容，不要直接改，也不要只在 review 报告里提，写成一份提案放进 `docs/agents/`：
    - 文件名用 `YYMMDD-description.md`，比如 `261231-add-scan-rule.md`。
    - 一份提案只提一件事。
    - 「修改意见」和「是否通过」由用户填，AI 留空。

   ```markdown
   # 提案标题

   > 背景原因：
   > 提出时间：YYYY 年 MM 月 DD 日
   > 提出模型：

   《章节名》增加 / 修改 / 删除条目 N：

   要写进 AGENTS.md 的原文
   
   ---

   修改意见：
   是否通过：
   ```
7. [RP] 设计文档变迁
   - 涉及目录：`docs/requirements/`、`docs/superpowers/specs/`。
   - 状态没到「已实施」的，直接改。
   - 状态由完成实现的那个 PR 改成「已实施」。一份设计文档分几个 PR 实现的，由最后一个 PR 改。
   - 「已实施」以后的改动只写梗概和大方向，不逐项写变了什么。细节以代码和 git 记录为准，文档代替不了代码。
   - 改法：在原来的行上加删除线，下面写一行新的，注明日期和原因，比如「（2026-11-28 改：xxx）」。
   - 代码块里加不了删除线：在原来的代码块上面注明「已废弃」，下面用一两句话写梗概，不重写代码块。
