# 中国传统色

一个面向设计师、前端开发者和传统文化内容创作者的中国传统色浏览、收藏与导出工具。

## 功能

- 浏览 325 个中国传统色，按 9 个色系分组。
- 搜索色名、HEX 或编号。
- 按色系筛选，当前色系使用代表色高亮。
- 点击色卡查看详情，复制 HEX、RGB、CMYK 和 CSS 变量。
- 收藏颜色到「我的调色盘」。
- 在调色盘中添加自定义颜色，并检查相同或相似颜色。
- 导出调色盘为 CSS、JSON 或 Markdown。
- 桌面端主色谱 6 列、调色盘 8 列，并支持响应式布局。

## 本地运行

```bash
npm install
npm run dev
```

打开：

```text
http://localhost:3000/
```

## 上线前检查

```bash
npm run lint
npm run test
npm run build
```

## 推荐部署

推荐使用 Vercel 部署：

- Framework Preset: Next.js
- Install Command: `npm install`
- Build Command: `npm run build`
- Output Directory: 留空

项目使用 `next build --webpack`，用于避开当前中文路径下 Turbopack 的构建兼容问题。
