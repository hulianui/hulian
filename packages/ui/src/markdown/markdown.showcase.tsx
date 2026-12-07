import type { ShowcaseSpec } from "../showcase/types";
import type { ProseSize } from "../prose/prose.types";
import { Markdown } from "./markdown";

const CODE_BLOCK_OPTIONS = { lineNumbers: true, maxLines: 5 };

const HEADING_IDS_SAMPLE = `## 安装

### 一行接入

## 铁律`;

const CUSTOM_FENCE_SAMPLE = `下面是一个自定义围栏：

\`\`\`callout
renderCodeBlock 返回非空节点时接管渲染；返回 null 则回落到默认 CodeBlock。
\`\`\``;

const SAMPLE = `## 快速排序

下面是一个简洁的实现：

\`\`\`js
function quickSort(arr) {
  if (arr.length <= 1) return arr;
  const [pivot, ...rest] = arr;
  return [
    ...quickSort(rest.filter((x) => x < pivot)),
    pivot,
    ...quickSort(rest.filter((x) => x >= pivot)),
  ];
}
\`\`\`

平均复杂度 **O(n log n)**，最坏 O(n²)。要点：

- 随机选 *pivot* 规避最坏情况
- 行内 \`代码\` 与[外链](https://developer.mozilla.org)正常渲染

> 引用块也支持，整体排版吃 Prose 语义 token。`;

const TABLE_SAMPLE = `## 组件对照

| 组件 | 用途 | 可编辑 |
| --- | --- | --- |
| Markdown | 只读渲染 | 否 |
| MarkdownEditor | 富文本编辑 | 是 |

行内 \`代码\` 与 **粗体** 在表格外正常渲染。`;

export const markdownShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "把 Markdown 源文本作为 children 传入，零依赖只读渲染，排版吃 Prose 语义 token。",
      code: `<Markdown>{\`## 快速排序

平均复杂度 **O(n log n)**，要点：

- 随机选 *pivot* 规避最坏情况
- 行内 \\\`代码\\\` 与[外链](https://mdn.io)正常渲染

> 引用块也支持。\`}</Markdown>`,
      render: () => (
        <div className="max-w-2xl">
          <Markdown>{SAMPLE}</Markdown>
        </div>
      ),
    },
    {
      title: "表格",
      description: "支持 GFM 风格表格，渲染为描边容器 + 表头浅底 + 行斑马纹。",
      code: `<Markdown>{\`## 组件对照

| 组件 | 用途 | 可编辑 |
| --- | --- | --- |
| Markdown | 只读渲染 | 否 |
| MarkdownEditor | 富文本编辑 | 是 |
\`}</Markdown>`,
      render: () => (
        <div className="max-w-2xl">
          <Markdown>{TABLE_SAMPLE}</Markdown>
        </div>
      ),
    },
    {
      title: "紧凑尺寸",
      description: 'size="sm" 透传给内部 Prose，整体排版基准降到 text-sm。',
      code: `<Markdown size="sm">{markdownSource}</Markdown>`,
      render: () => (
        <div className="max-w-2xl">
          <Markdown size="sm">{SAMPLE}</Markdown>
        </div>
      ),
    },
    {
      title: "继承父级排版",
      description: "inheritTypography 让字号与行距跟随外层容器（如阅读器档位），此时 size 不再生效。",
      code: `<div className="text-lg leading-9">
  <Markdown inheritTypography>{"外层控制字号与行距，正文 **粗体** 与 \`代码\` 跟随继承。"}</Markdown>
</div>`,
      render: () => (
        <div className="max-w-2xl text-lg leading-9">
          <Markdown inheritTypography>{"外层控制字号与行距，正文 **粗体** 与 `代码` 跟随继承。"}</Markdown>
        </div>
      ),
    },
    {
      title: "标题锚点 ID",
      description: "headingIds 为标题生成锚点 id，传字符串可追加命名空间前缀，配合 extractHeadings 生成目录。",
      code: `<Markdown headingIds="doc-">{source}</Markdown>`,
      render: () => (
        <div className="max-w-2xl">
          <Markdown headingIds="doc-">{HEADING_IDS_SAMPLE}</Markdown>
        </div>
      ),
    },
    {
      title: "代码块展示选项",
      description: "codeBlock 透传给内部 CodeBlock（如行号、最大行数折叠）；建议提到模块级常量避免破坏 memo。",
      code: `const CODE_BLOCK_OPTIONS = { lineNumbers: true, maxLines: 5 };

<Markdown codeBlock={CODE_BLOCK_OPTIONS}>{markdownSource}</Markdown>`,
      render: () => (
        <div className="max-w-2xl">
          <Markdown codeBlock={CODE_BLOCK_OPTIONS}>{SAMPLE}</Markdown>
        </div>
      ),
    },
    {
      title: "自定义围栏渲染",
      description: "renderCodeBlock 拦截指定语言的围栏代码块；返回 null/undefined 时自动回落到默认 CodeBlock。",
      code: `<Markdown
  renderCodeBlock={({ lang, code }) =>
    lang === "callout" ? (
      <div className="rounded-lg border border-primary/30 bg-primary-subtle px-3.5 py-2.5 text-sm">
        {code}
      </div>
    ) : null
  }
>
  {source}
</Markdown>`,
      render: () => (
        <div className="max-w-2xl">
          <Markdown
            renderCodeBlock={({ lang, code }) =>
              lang === "callout" ? (
                <div className="rounded-lg border border-primary/30 bg-primary-subtle px-3.5 py-2.5 text-sm text-foreground">
                  {code}
                </div>
              ) : null
            }
          >
            {CUSTOM_FENCE_SAMPLE}
          </Markdown>
        </div>
      ),
    },
  ],
  controls: [
    {
      prop: "size",
      type: "select",
      options: ["base", "sm", "inherit"],
      defaultValue: "base",
      label: "排版尺寸",
    },
  ],
  states: [
    {
      name: "完整富文本（标题/代码块/列表/行内/引用）",
      render: () => (
        <div className="max-w-2xl">
          <Markdown>{SAMPLE}</Markdown>
        </div>
      ),
    },
  ],
  renderWithProps: (p) => (
    <div className="max-w-2xl">
      <Markdown size={(p.size as ProseSize) ?? "base"}>{SAMPLE}</Markdown>
    </div>
  ),
  toCode: (p) =>
    [
      `<Markdown size="${(p.size as string) ?? "base"}">{\``,
      `## 标题`,
      ``,
      `正文 **粗体** 与 \\\`代码\\\``,
      `\`}</Markdown>`,
    ].join("\n"),
};
