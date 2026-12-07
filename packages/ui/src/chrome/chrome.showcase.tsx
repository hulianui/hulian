import type { ShowcaseSpec } from "../showcase/types";
import { Chrome } from "./chrome";

function Demo() {
  return (
    <div className="grid h-44 place-items-center bg-gradient-to-br from-chart-1/20 to-chart-3/20 text-sm text-muted-foreground">
      你的网页截图放这里
    </div>
  );
}

export const chromeShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "Chrome 外壳带标签页条 + 工具栏，包裹任意内容。",
      code: `<Chrome url="hulian.design" style={{ width: 375 }}>
  <img src="/screenshot.png" alt="" />
</Chrome>`,
      render: () => (
        <Chrome url="hulian.design" style={{ width: 375 }}>
          <Demo />
        </Chrome>
      ),
    },
    {
      title: "自定义标签标题",
      description: "title 设置标签页标题，缺省时回退取 url。",
      code: `<Chrome url="hulian.design" title="瑚琏 Hulian" style={{ width: 375 }}>
  <img src="/screenshot.png" alt="" />
</Chrome>`,
      render: () => (
        <Chrome url="hulian.design" title="瑚琏 Hulian" style={{ width: 375 }}>
          <Demo />
        </Chrome>
      ),
    },
    {
      title: "图片截图",
      description: "传 imageSrc 直接渲染网页截图（优先于 children）。",
      code: `<Chrome url="hulian.design" imageSrc="/screenshot.png" style={{ width: 375 }} />`,
      render: () => (
        <Chrome url="hulian.design" style={{ width: 375 }}>
          <Demo />
        </Chrome>
      ),
    },
    {
      title: "工具栏右侧入口",
      description: "通过 headerExtra 在工具栏右端放入扩展或工具入口；不传时保持默认占位宽度。",
      code: `<Chrome
  url="hulian.design"
  title="瑚琏 Hulian"
  style={{ width: 375 }}
  headerExtra={
    <button
      type="button"
      className="rounded px-1.5 py-0.5 text-xs text-muted-foreground hover:bg-bg hover:text-foreground"
    >
      分享
    </button>
  }
>
  <img src="/screenshot.png" alt="" />
</Chrome>`,
      render: () => (
        <Chrome
          url="hulian.design"
          title="瑚琏 Hulian"
          style={{ width: 375 }}
          headerExtra={
            <button
              type="button"
              className="rounded px-1.5 py-0.5 text-xs text-muted-foreground hover:bg-bg hover:text-foreground"
            >
              分享
            </button>
          }
        >
          <Demo />
        </Chrome>
      ),
    },
  ],
  controls: [
    { prop: "url", type: "text", defaultValue: "hulian.design" },
    { prop: "title", type: "text", defaultValue: "瑚琏 Hulian" },
  ],
  states: [
    {
      name: "default（标签页 + 工具栏包裹内容）",
      render: () => (
        <Chrome style={{ width: 375 }}>
          <Demo />
        </Chrome>
      ),
    },
  ],
  renderWithProps: (p) => (
    <Chrome style={{ width: 375 }} url={p.url as string} title={p.title as string}>
      <Demo />
    </Chrome>
  ),
  toCode: (p) =>
    `<Chrome url="${p.url}" title="${p.title}">\n  <img src="/screenshot.png" />\n</Chrome>`,
};
