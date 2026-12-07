"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { BorderBeam } from "../border-beam";
import { Snippet, SnippetGroup } from "./snippet";

function PlainCompactDemo() {
  const [lastCopied, setLastCopied] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>订单号</span>
        <Snippet variant="plain" size="sm" onCopy={(v) => setLastCopied(v)}>
          ORD-20261202-001
        </Snippet>
      </div>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>OpenID</span>
        <Snippet variant="plain" size="sm" onCopy={(v) => setLastCopied(v)}>
          o6_bmjrPTlm6_2sgVt7hMZOPfL2M
        </Snippet>
      </div>
      {lastCopied && (
        <span className="text-xs text-primary">onCopy 已触发：{lastCopied}</span>
      )}
    </div>
  );
}

export const snippetShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "单行可复制命令，默认带 $ 提示符与右侧复制按钮。",
      code: `<Snippet>pnpm add @hulianui/ui</Snippet>`,
      render: () => <Snippet>pnpm add @hulianui/ui</Snippet>,
    },
    {
      title: "无提示符（代码片段）",
      description: "symbol={null} 去掉提示符，按 JS 规则着色，适合粘贴代码片段。",
      code: `<Snippet symbol={null}>const theme = useTheme()</Snippet>`,
      render: () => <Snippet symbol={null}>const theme = useTheme()</Snippet>,
    },
    {
      title: "自定义复制文本",
      description: "text 指定实际复制内容，可与展示文本不同。",
      code: `<Snippet text="pnpm --filter @hulianui/ui build">
  pnpm --filter ... build
</Snippet>`,
      render: () => (
        <Snippet text="pnpm --filter @hulianui/ui build">pnpm --filter ... build</Snippet>
      ),
    },
    {
      title: "紧凑行内字段（plain + sm + onCopy）",
      description:
        "variant=\"plain\" 去边框/底色与默认提示符，配合 size=\"sm\" 与 onCopy 回调，适合表格单元格、Descriptions 中的订单号/OpenID 等行内可复制字段。",
      code: `<Snippet
  variant="plain"
  size="sm"
  onCopy={(v) => console.log("copied:", v)}
>
  ORD-20261202-001
</Snippet>`,
      render: () => <PlainCompactDemo />,
    },
    {
      title: "一组上手步骤（SnippetGroup）",
      description:
        "SnippetGroup 把几条命令堆叠在同一张卡里，组画外框与分隔线；muted 标出次要行；overlay 放 BorderBeam 这类装饰层。",
      code: `<SnippetGroup overlay={<BorderBeam size={120} duration={9} />}>
  <Snippet>pnpm add @hulianui/ui @hulianui/tokens</Snippet>
  <Snippet>npx @hulianui/mcp init-agent</Snippet>
  <Snippet symbol={null} highlight={false} muted>https://hulian.dev/start</Snippet>
</SnippetGroup>`,
      render: () => (
        <SnippetGroup overlay={<BorderBeam size={120} duration={9} />} className="w-full max-w-md">
          <Snippet>pnpm add @hulianui/ui @hulianui/tokens</Snippet>
          <Snippet>npx @hulianui/mcp init-agent</Snippet>
          <Snippet symbol={null} highlight={false} muted>
            https://hulian.dev/start
          </Snippet>
        </SnippetGroup>
      ),
    },
  ],
  controls: [
    {
      prop: "variant",
      type: "select",
      options: ["outline", "plain"],
      defaultValue: "outline",
      label: "变体",
    },
    {
      prop: "size",
      type: "select",
      options: ["md", "sm"],
      defaultValue: "md",
      label: "尺寸",
    },
    { prop: "muted", type: "boolean", defaultValue: false, label: "次要样式" },
  ],
  states: [
    { name: "command", render: () => <Snippet>pnpm add @hulianui/ui</Snippet> },
    { name: "no-symbol", render: () => <Snippet symbol={null}>const theme = useTheme()</Snippet> },
    {
      name: "plain-sm",
      render: () => (
        <Snippet variant="plain" size="sm">
          ORD-20261202-001
        </Snippet>
      ),
    },
    { name: "long", render: () => <Snippet>pnpm --filter @hulianui/ui build</Snippet> },
  ],
  renderWithProps: (p) => (
    <Snippet
      variant={p.variant === "plain" ? "plain" : "outline"}
      size={p.size === "sm" ? "sm" : "md"}
      muted={p.muted === true}
    >
      {p.variant === "plain" ? "ORD-20261202-001" : "pnpm add @hulianui/ui"}
    </Snippet>
  ),
  toCode: (p) => {
    const attrs = [
      p.variant === "plain" ? 'variant="plain"' : "",
      p.size === "sm" ? 'size="sm"' : "",
      p.muted === true ? "muted" : "",
    ]
      .filter(Boolean)
      .join(" ");
    const text = p.variant === "plain" ? "ORD-20261202-001" : "pnpm add @hulianui/ui";
    return `<Snippet${attrs ? ` ${attrs}` : ""}>${text}</Snippet>`;
  },
};
