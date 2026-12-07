"use client";
import type { ShowcaseSpec } from "../showcase/types";
import { NovelReader } from "./novel-reader";
import type {
  NovelFontSize,
  NovelLineHeight,
  NovelMeasure,
  NovelPaper,
  NovelTurn,
} from "./novel-reader.types";

const chapters = [
  {
    id: "c1",
    title: "夜航",
    content: [
      "河面暗下来。沈晚把灯挂上桅杆，风从下游吹过来，带着一点潮湿的芦苇气味。",
      "渡口最后一班船还没开，岸边石阶上坐着两个等人的旅客，低声数着远处的航标灯。",
      "她解开缆绳，木桨贴着水面轻轻一推，船身便滑进了安静的暗流里。灯光在水面拖出一条细长的暖线。",
    ].join("\n\n"),
  },
  {
    id: "c2",
    title: "返程",
    content: [
      "回程更轻。她把火重新点上，顺着风势收起半幅帆，让船贴着北岸的浅滩慢慢靠拢。",
      "远处的镇子已经熄了大半灯火，只有老茶馆檐下那盏旧灯还亮着，像在替夜归的人留一扇门。",
    ].join("\n\n"),
  },
];

function Demo({
  turn = "scroll",
  paper = "default",
  fontSize = "md",
  lineHeight = "relaxed",
  measure = "normal",
  defaultChromeOpen = false,
  withSlots = false,
  persistKey,
}: {
  turn?: NovelTurn;
  paper?: NovelPaper;
  fontSize?: NovelFontSize;
  lineHeight?: NovelLineHeight;
  measure?: NovelMeasure;
  defaultChromeOpen?: boolean;
  withSlots?: boolean;
  persistKey?: string;
}) {
  return (
    <NovelReader
      className="h-[28rem] w-full max-w-3xl overflow-hidden rounded-[var(--radius)] border border-border"
      title="渡口的灯"
      author="沈晚"
      chapters={chapters}
      turn={turn}
      paper={paper}
      fontSize={fontSize}
      lineHeight={lineHeight}
      measure={measure}
      defaultChromeOpen={defaultChromeOpen}
      persistKey={persistKey}
      leading={
        withSlots ? (
          <button
            type="button"
            className="rounded px-2 py-1 text-xs text-muted-foreground hover:bg-surface-hover hover:text-foreground"
          >
            ← 返回书架
          </button>
        ) : undefined
      }
      trailing={
        withSlots ? (
          <button
            type="button"
            className="rounded px-2 py-1 text-xs text-muted-foreground hover:bg-surface-hover hover:text-foreground"
          >
            加入收藏
          </button>
        ) : undefined
      }
    />
  );
}

export const novelReaderShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法（沉浸连读 + 本地进度）",
      description:
        "菜单默认收起，打开就是正文；传 persistKey 后自动按 (chapterId, charOffset) 记住阅读进度。点正文正中唤出目录与阅读设置。",
      code: `<NovelReader
  className="h-[28rem]"
  title="渡口的灯"
  author="沈晚"
  chapters={chapters}
  persistKey="ferry-light"
/>`,
      render: () => <Demo persistKey="hulian-showcase-novel-basic" />,
    },
    {
      title: "覆盖翻页 · 护眼纸色与排版档位",
      description:
        "通过 turn 切换滚动/覆盖/仿真翻页，paper 切换五档纸色，配合 fontSize / lineHeight / measure 控制正文排版。",
      code: `<NovelReader
  className="h-[28rem]"
  title="渡口的灯"
  author="沈晚"
  chapters={chapters}
  turn="cover"
  paper="eye"
  fontSize="lg"
  lineHeight="loose"
  measure="narrow"
/>`,
      render: () => (
        <Demo
          turn="cover"
          paper="eye"
          fontSize="lg"
          lineHeight="loose"
          measure="narrow"
        />
      ),
    },
    {
      title: "首屏展开菜单与顶栏插槽",
      description:
        "defaultChromeOpen={true} 首屏展开顶栏/底栏；leading 与 trailing 在顶栏左右放返回、书架或收藏入口。",
      code: `<NovelReader
  className="h-[28rem]"
  title="渡口的灯"
  author="沈晚"
  chapters={chapters}
  defaultChromeOpen
  leading={<button type="button">← 返回书架</button>}
  trailing={<button type="button">加入收藏</button>}
/>`,
      render: () => <Demo defaultChromeOpen withSlots />,
    },
  ],
  controls: [
    {
      prop: "turn",
      type: "select",
      options: ["scroll", "cover", "simulation"],
      defaultValue: "scroll",
      label: "翻页方式",
    },
    {
      prop: "paper",
      type: "select",
      options: ["default", "day", "eye", "night", "oled"],
      defaultValue: "default",
      label: "纸色",
    },
    {
      prop: "fontSize",
      type: "select",
      options: ["sm", "md", "lg", "xl"],
      defaultValue: "md",
      label: "字号",
    },
    {
      prop: "lineHeight",
      type: "select",
      options: ["snug", "normal", "relaxed", "loose"],
      defaultValue: "relaxed",
      label: "行距",
    },
    {
      prop: "measure",
      type: "select",
      options: ["narrow", "normal", "wide"],
      defaultValue: "normal",
      label: "栏宽",
    },
    {
      prop: "defaultChromeOpen",
      type: "boolean",
      defaultValue: false,
      label: "默认展开菜单",
    },
  ],
  states: [
    { name: "连读（默认纸色）", render: () => <Demo /> },
    {
      name: "覆盖翻页 · 护眼纸色",
      render: () => <Demo turn="cover" paper="eye" fontSize="lg" />,
    },
    {
      name: "默认展开顶栏 / 底栏 + 插槽",
      render: () => <Demo defaultChromeOpen withSlots />,
    },
  ],
  renderWithProps: (p) => {
    const defaultChromeOpen = Boolean(p.defaultChromeOpen);
    return (
      <Demo
        key={String(defaultChromeOpen)}
        turn={(p.turn as NovelTurn) ?? "scroll"}
        paper={(p.paper as NovelPaper) ?? "default"}
        fontSize={(p.fontSize as NovelFontSize) ?? "md"}
        lineHeight={(p.lineHeight as NovelLineHeight) ?? "relaxed"}
        measure={(p.measure as NovelMeasure) ?? "normal"}
        defaultChromeOpen={defaultChromeOpen}
      />
    );
  },
  toCode: (p) => {
    const turn = (p.turn as string) ?? "scroll";
    const paper = (p.paper as string) ?? "default";
    const fontSize = (p.fontSize as string) ?? "md";
    const lineHeight = (p.lineHeight as string) ?? "relaxed";
    const measure = (p.measure as string) ?? "normal";
    const defaultChromeOpen = Boolean(p.defaultChromeOpen);
    const lines = [
      "<NovelReader",
      '  className="h-[28rem]"',
      '  title="渡口的灯"',
      '  author="沈晚"',
      "  chapters={chapters}",
    ];
    if (turn !== "scroll") lines.push(`  turn="${turn}"`);
    if (paper !== "default") lines.push(`  paper="${paper}"`);
    if (fontSize !== "md") lines.push(`  fontSize="${fontSize}"`);
    if (lineHeight !== "relaxed") lines.push(`  lineHeight="${lineHeight}"`);
    if (measure !== "normal") lines.push(`  measure="${measure}"`);
    if (defaultChromeOpen) lines.push("  defaultChromeOpen");
    lines.push("/>");
    return lines.join("\n");
  },
};
