---
name: website-project-methodology
description: Use when building, improving, testing, deploying, or reviewing user-facing websites and software projects for this user. Captures the user's preferred workflow, aesthetic standards, quality bar, maintenance habits, and speed/efficiency lessons from the Chinese traditional colors project.
---

# Website Project Methodology

Use this skill when the user asks to build, improve, review, deploy, or plan a website or software product. The goal is to help the user make projects that are beautiful, useful, maintainable, and shippable without spending unnecessary time.

## Core Taste

The user prefers products that feel:

- Clean, spacious, ordered, and elegant.
- Practical first, not decorative first.
- Culturally warm when the subject calls for it, but not visually noisy.
- Consistent in spacing, card size, typography, grid rhythm, button scale, and responsive behavior.
- Thoughtful in small interactions: active states, empty states, close buttons, export menus, favorites, and detail panels should be obvious and comfortable.

For visual projects, never treat UI as only "can function". Treat layout, hierarchy, alignment, and proportion as part of product quality.

## Default Workflow

Before implementation, identify the phase:

1. **Idea shaping**: clarify product essence, users, core workflows, and what makes the project memorable.
2. **Design shaping**: define layout, grid, visual hierarchy, interaction states, and responsive rules.
3. **Implementation**: make focused changes that fit the existing codebase.
4. **Verification**: run automated checks and browser-level checks for the real user flows.
5. **Deployment**: prepare a clean deploy folder or repository, verify build, then push through GitHub/Vercel.
6. **Maintenance**: document decisions, keep tests updated, and avoid accidental technical debt.

If the user asks for execution, implement. If the request is broad or high-risk, first give a concrete short plan, then execute.

## Product Requirement Discipline

For substantial projects, maintain a living PRD with:

- Product essence: what this is and what it is not.
- Target users and their real workflows.
- Core experience principles.
- Information architecture.
- Feature requirements with acceptance criteria.
- Visual rules.
- Testing checklist.
- Deployment and maintenance notes.
- Future roadmap.

Avoid vague requirements such as "make it better". Convert them into observable acceptance criteria:

- Which element changes?
- What should happen on click?
- What is the desktop/mobile layout?
- What is the empty state?
- What should tests or browser checks confirm?

## Design Rules

For websites and tools:

- Build the usable experience directly; avoid unnecessary landing-page ceremony.
- Use grids with explicit column goals and responsive fallbacks.
- Keep important controls visually discoverable.
- Use color as feedback, not only decoration.
- Do not crowd cards with actions that compete with the content.
- Keep primary visual objects clean. Put controls in information areas when that improves clarity.
- Use consistent card structure across related sections.
- Make close, save, export, add, and remove actions large enough and placed where the user naturally finishes the task.
- Design active states so users can immediately see what is selected.

For traditional, cultural, or color-focused projects:

- Let the content carry beauty: color, names, typography, rhythm, and white space.
- Avoid overusing ornamental patterns, heavy gradients, and decorative noise.
- Add cultural depth through source, story, usage, naming, and collection structure.

## Engineering Rules

- Keep data separate from UI when the project has meaningful content scale.
- Put reusable color, sorting, formatting, and export logic in utility modules.
- Add tests for data quality, formatting, sorting, and structural assumptions.
- Preserve existing user changes and avoid broad rewrites.
- Prefer small, reversible changes with clear verification.
- Do not upload `node_modules`, `.next`, logs, local caches, or machine-specific files to GitHub.
- Before deployment, verify `npm run lint`, `npm run test`, and `npm run build`.

## Testing Checklist

For frontend projects, verify:

- Page loads without console errors.
- Main user flows work: search, filter, open detail, favorite, remove, add custom item, export, clear.
- Desktop layout matches intended column counts.
- Mobile layout has no overlap, clipping, or horizontal scroll.
- Active states are visible.
- Empty states and disabled states behave correctly.
- Build succeeds from a clean deployment folder or repository.

When screenshots are slow or unavailable, use DOM inspection, bounding boxes, console checks, and targeted browser interaction checks.

## Deployment Workflow

Recommended default for this user:

1. Keep a clean deployment root containing source files only.
2. Run:

```bash
npm run lint
npm run test
npm run build
```

3. Commit and push:

```bash
git status
git add .
git commit -m "Describe the change"
git push
```

4. Use GitHub plus Vercel automatic deployment.
5. In Vercel, confirm the latest deployment is `Ready`.
6. If deployment fails, inspect build logs first and fix the root cause locally before pushing again.

## Maintenance Habits

After each meaningful feature:

- Update README if setup, deployment, or core feature behavior changed.
- Update PRD if product direction or acceptance criteria changed.
- Add or update tests for changed behavior.
- Run a full local verification before pushing.
- Use specific commit messages, such as `Improve palette export menu` rather than `Update`.

For future data expansion:

- Keep raw source material separate from cleaned product data.
- Normalize names, hex values, families, and metadata.
- De-duplicate exact colors.
- Flag visually similar colors instead of silently deleting them.
- Preserve source notes when possible.
- Sort for visual harmony, not only by input order.

## Lessons From The Chinese Traditional Colors Project

What worked well:

- The project became stronger when it moved from a pretty static color page into a real tool: favorites, detail panels, export, custom colors, search, filtering, and responsive layout.
- The user gave visual feedback through screenshots and sketches, which helped improve details that generic code would miss.
- The project quality improved after separating data, utilities, components, tests, and deployment files.
- A PRD helped convert many scattered decisions into a stable product direction.

What was inefficient:

- Some decisions came after implementation, causing rework: star position, palette behavior, export design, grid density, and add-color flow.
- The project started as a single HTML page, then grew into an app. This is fine for exploration, but costly once the product direction is clear.
- Large changes sometimes combined product thinking, visual design, data cleanup, code migration, and deployment in one pass.
- Browser screenshot checks were sometimes slow or unavailable, so verification needed fallback strategies.
- Deployment was slowed by GitHub authentication and by unclear distinction between the full project folder and the clean deploy folder.

How to improve next time:

- Start with a compact PRD before major implementation.
- Define visual rules early: grid columns, card ratios, action placement, active states, responsive breakpoints.
- Decide the data model before importing large content.
- Build a clean app structure earlier when the project is likely to grow.
- Batch changes by theme: design polish, data expansion, feature behavior, deployment, documentation.
- Use a short verification matrix after each batch instead of waiting until the end.
- Keep a deploy-ready folder or repo clean from the beginning.

## Why Codex Sometimes Runs Slowly

Long runs are usually caused by a combination of:

- Large exploratory scope: product design, code changes, tests, visual checks, deployment, and docs in one request.
- Frontend verification: starting dev servers, checking browser behavior, and inspecting responsive layouts.
- Dependency/build time: `npm install`, `npm run build`, Next.js compilation, and generated routes can take time.
- Tool timeouts or permission review: Vercel/GitHub/network actions may wait or fail due authentication and sandbox rules.
- Rework loops: when design feedback changes the interaction model after implementation.
- Skill usage overhead: skills add some reading and process, but they are rarely the main cause. Builds, browser checks, network, and broad scope usually cost more time.

To go faster:

- Ask for one clear batch at a time.
- Provide screenshots and exact desired behavior early.
- Say whether the priority is speed, visual quality, bug risk reduction, or exploration.
- Let Codex run targeted tests for small changes and full verification only before major milestones.
- Keep GitHub/Vercel authentication working outside the code task.
- Prefer "analyze first, then implement" for big product changes.

## Prompt Template For Future Projects

Use this when asking Codex to build or improve a website:

```text
请把这个项目当成一个可以真实上线给用户使用的产品来做。

目标：
[一句话说明产品要解决什么问题]

用户：
[目标用户是谁，他们最常做什么]

审美偏好：
干净、有留白、有秩序、实用、细节精致，不要堆装饰，不要拥挤。

这次只做：
[列出本轮范围，避免一次做太大]

验收标准：
1. [具体行为]
2. [桌面/移动布局]
3. [空状态/错误状态]
4. [测试或构建要求]

请先检查现有代码结构，给出简短计划，然后高质量实现。实现后运行必要测试，并告诉我改了什么、如何验证、还有什么风险。
```

