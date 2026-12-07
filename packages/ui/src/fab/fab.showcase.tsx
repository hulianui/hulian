"use client";
import { Plus, Search, Copy, ExternalLink, GripVertical } from "../_icons";
import type { ShowcaseSpec } from "../showcase/types";
import { Fab } from "./fab";
import type { FabPosition } from "./fab.types";

// Fab 默认 fixed 贴视口，gallery 里会飘到整页角落；demo 用 relative 框 + className="absolute" 收进框内，保留 position 偏移。
function FabBox({
  withActions,
  label,
  draggable,
  position = "bottom-right",
  size = "md",
}: {
  withActions?: boolean;
  label?: string;
  draggable?: boolean;
  position?: FabPosition;
  size?: "sm" | "md";
}) {
  return (
    <div
      className={`relative ${withActions ? "h-72" : "h-56"} w-full max-w-md overflow-hidden rounded-[var(--radius)] border border-border bg-surface-hover`}
    >
      <div className="p-4 text-sm text-muted-foreground">
        {draggable
          ? "按住悬浮按钮可拖着走（松手后停在原地）。"
          : `悬浮按钮${withActions ? "（点击展开子动作）" : label ? "（extended 胶囊态）" : ""}。`}
      </div>
      <Fab
        className="absolute"
        position={position}
        size={size}
        label={label}
        draggable={draggable}
        actions={
          withActions
            ? [
                { key: "search", icon: <Search className="size-5" aria-hidden />, label: "搜索" },
                { key: "copy", icon: <Copy className="size-5" aria-hidden />, label: "复制" },
                { key: "link", icon: <ExternalLink className="size-5" aria-hidden />, label: "分享" },
              ]
            : undefined
        }
        icon={
          // 可拖拽示例用抓握手柄图标，让「按住能拖」在按钮本体上就可读，不必只靠旁边说明文字。
          draggable ? (
            <GripVertical className="size-5" aria-hidden />
          ) : label ? (
            <ExternalLink className="size-5" aria-hidden />
          ) : (
            <Plus className={size === "sm" ? "size-5" : "size-6"} aria-hidden />
          )
        }
      />
    </div>
  );
}

export const fabShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "默认 fixed 贴视口右下；无 actions 时主钮直接触发 onClick。",
      code: `<Fab icon={<Plus />} onClick={() => alert("新建")} />`,
      render: () => <FabBox />,
    },
    {
      title: "位置与尺寸",
      description: "position 控制贴边位置（bottom-right / bottom-left / bottom-center），size 支持 md（56px）与 sm（48px）。",
      code: `<>
  <Fab position="bottom-left" size="sm" icon={<Plus />} />
  <Fab position="bottom-center" size="md" icon={<Plus />} />
</>`,
      render: () => (
        <div className="relative h-44 w-full max-w-md overflow-hidden rounded-[var(--radius)] border border-border bg-surface-hover">
          <div className="p-4 text-sm text-muted-foreground">
            左下 sm（48px）与居中 md（56px）。
          </div>
          <Fab className="absolute" position="bottom-left" size="sm" />
          <Fab className="absolute" position="bottom-center" size="md" />
        </div>
      ),
    },
    {
      title: "Extended 胶囊",
      description: "传 label 后主钮从圆形变为「图标 + 文字」自适应宽度胶囊。",
      code: `<Fab label="返回示例库" icon={<ExternalLink />} />`,
      render: () => <FabBox label="返回示例库" />,
    },
    {
      title: "Speed-dial 子动作",
      description: "提供 actions 则点主钮展开/收起一组子动作，主钮图标旋转 45°。",
      code: `<Fab
  actions={[
    { key: "search", icon: <Search />, label: "搜索" },
    { key: "copy", icon: <Copy />, label: "复制" },
    { key: "link", icon: <ExternalLink />, label: "分享" },
  ]}
/>`,
      render: () => <FabBox withActions />,
    },
    {
      title: "可拖拽",
      description:
        "draggable 默认关闭（不开则按住不动）。开启后按住主钮即可拖到任意位置；位移超过 3px 视为拖拽，本次抬手不触发 onClick。",
      code: `<Fab draggable label="按住拖我" icon={<GripVertical />} onClick={() => alert("新建")} />`,
      render: () => <FabBox draggable label="按住拖我" />,
    },
  ],
  controls: [
    {
      prop: "position",
      type: "select",
      options: ["bottom-right", "bottom-left", "bottom-center"],
      defaultValue: "bottom-right",
      label: "位置",
    },
    {
      prop: "size",
      type: "select",
      options: ["sm", "md"],
      defaultValue: "md",
      label: "尺寸",
    },
    {
      prop: "draggable",
      type: "boolean",
      defaultValue: false,
      label: "可拖拽",
    },
  ],
  states: [
    { name: "单按钮", render: () => <FabBox /> },
    { name: "小尺寸（sm）", render: () => <FabBox size="sm" /> },
    { name: "Extended 胶囊（带文字）", render: () => <FabBox label="返回示例库" /> },
    { name: "Speed-dial 子动作", render: () => <FabBox withActions /> },
    { name: "可拖拽（draggable）", render: () => <FabBox draggable label="按住拖我" /> },
  ],
  renderWithProps: (p) => (
    <FabBox
      withActions
      position={p.position as FabPosition}
      size={p.size as "sm" | "md"}
      draggable={Boolean(p.draggable)}
    />
  ),
  toCode: (p) => {
    const props: string[] = [];
    if (p.position && p.position !== "bottom-right") props.push(`position="${p.position}"`);
    if (p.size && p.size !== "md") props.push(`size="${p.size}"`);
    if (p.draggable) props.push("draggable");
    const attrStr = props.length ? `\n  ${props.join("\n  ")}` : "";
    return `<Fab${attrStr}\n  actions={[\n    { key: "search", icon: <Search />, label: "搜索" },\n    { key: "share", icon: <Share />, label: "分享" },\n  ]}\n/>`;
  },
};
