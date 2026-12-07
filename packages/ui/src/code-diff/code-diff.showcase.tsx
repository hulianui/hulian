"use client";
import type { ShowcaseSpec } from "../showcase/types";
import { CodeDiff } from "./code-diff";

const OLD = `export function greet(name) {
  const msg = "hi " + name;
  console.log(msg);
  return msg;
}`;

const NEW = `export function greet(name, lang = "en") {
  const prefix = lang === "zh" ? "你好 " : "hi ";
  const msg = prefix + name;
  return msg;
}`;

export const codeDiffShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法（unified 单栏）",
      description: "传入 oldText / newText，自动逐行 diff，新增绿 / 删除红。",
      code: `<CodeDiff filename="greet.ts" oldText={oldText} newText={newText} />`,
      render: () => (
        <div className="w-full max-w-xl">
          <CodeDiff filename="greet.ts" oldText={OLD} newText={NEW} />
        </div>
      ),
    },
    {
      title: "双栏对照（split）",
      description: "mode=\"split\" 左旧右新并排展示，便于大段改动对照。",
      code: `<CodeDiff mode="split" filename="greet.ts" oldText={oldText} newText={newText} />`,
      render: () => (
        <div className="w-full max-w-2xl">
          <CodeDiff mode="split" filename="greet.ts" oldText={OLD} newText={NEW} />
        </div>
      ),
    },
    {
      title: "纯新增（新建文件）",
      description: "oldText 为空串时，每行都判为新增。",
      code: `<CodeDiff filename="hello.txt" oldText="" newText={"line 1\\nline 2\\nline 3"} />`,
      render: () => (
        <div className="w-full max-w-xl">
          <CodeDiff filename="hello.txt" oldText="" newText={"line 1\nline 2\nline 3"} />
        </div>
      ),
    },
    {
      title: "隐藏行号",
      description: "showLineNumbers={false} 去掉两侧行号槽，节省横向空间。",
      code: `<CodeDiff filename="greet.ts" oldText={oldText} newText={newText} showLineNumbers={false} />`,
      render: () => (
        <div className="w-full max-w-xl">
          <CodeDiff
            filename="greet.ts"
            oldText={OLD}
            newText={NEW}
            showLineNumbers={false}
          />
        </div>
      ),
    },
    {
      title: "行级批注（annotations）",
      description: "按 side 与 1-based 行号锚定批注：在行号旁渲染 gutter 标记，unified 模式下于该行下方插入整宽 content 槽。",
      code: `<CodeDiff
  filename="greet.ts"
  oldText={oldText}
  newText={newText}
  annotations={[
    {
      side: "new",
      line: 2,
      gutter: <span className="size-2 rounded-full bg-warning" />,
      content: <div className="text-xs text-muted-foreground">建议把默认语言前缀抽到 i18n 字典中。</div>,
    },
  ]}
/>`,
      render: () => (
        <div className="w-full max-w-xl">
          <CodeDiff
            filename="greet.ts"
            oldText={OLD}
            newText={NEW}
            annotations={[
              {
                side: "new",
                line: 2,
                gutter: <span className="size-2 rounded-full bg-warning" />,
                content: (
                  <div className="text-xs text-muted-foreground">
                    建议把默认语言前缀抽到 i18n 字典中。
                  </div>
                ),
              },
            ]}
          />
        </div>
      ),
    },
  ],
  controls: [
    {
      prop: "mode",
      type: "select",
      options: ["unified", "split"],
      defaultValue: "unified",
      label: "模式",
    },
    { prop: "showLineNumbers", type: "boolean", defaultValue: true, label: "行号" },
  ],
  states: [
    {
      name: "unified（单栏）",
      render: () => (
        <div className="w-full max-w-xl">
          <CodeDiff filename="greet.ts" oldText={OLD} newText={NEW} />
        </div>
      ),
    },
    {
      name: "split（双栏对照）",
      render: () => (
        <div className="w-full max-w-2xl">
          <CodeDiff mode="split" filename="greet.ts" oldText={OLD} newText={NEW} />
        </div>
      ),
    },
    {
      name: "纯新增（新建文件）",
      render: () => (
        <div className="w-full max-w-xl">
          <CodeDiff filename="hello.txt" oldText="" newText={"line 1\nline 2\nline 3"} />
        </div>
      ),
    },
  ],
  renderWithProps: (p) => (
    <div className="w-full max-w-xl">
      <CodeDiff
        filename="greet.ts"
        oldText={OLD}
        newText={NEW}
        mode={p.mode as "unified" | "split"}
        showLineNumbers={p.showLineNumbers as boolean}
      />
    </div>
  ),
  toCode: (p) =>
    `<CodeDiff${p.mode === "split" ? ' mode="split"' : ""}${p.showLineNumbers === false ? " showLineNumbers={false}" : ""} filename="greet.ts" oldText={old} newText={next} />`,
};
