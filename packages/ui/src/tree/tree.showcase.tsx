"use client";
import { useState } from "react";
import { Folder } from "lucide-react";
import type { ShowcaseSpec } from "../showcase/types";
import { Tree } from "./tree";
import type { TreeNode } from "./tree-core";
import type { TreeDropEvent } from "./tree.types";

const NODES: TreeNode[] = [
  {
    key: "design",
    label: "设计",
    icon: <Folder />,
    children: [
      { key: "tokens", label: "Tokens" },
      { key: "theme", label: "主题" },
      { key: "motion", label: "动效", disabled: true },
    ],
  },
  {
    key: "components",
    label: "组件",
    icon: <Folder />,
    children: [
      {
        key: "form",
        label: "表单",
        children: [
          { key: "input", label: "Input" },
          { key: "select", label: "Select" },
        ],
      },
      {
        key: "feedback",
        label: "反馈",
        children: [
          { key: "alert", label: "Alert" },
          { key: "toast", label: "Toast" },
        ],
      },
    ],
  },
  { key: "docs", label: "文档" },
];

function Box({ children }: { children: React.ReactNode }) {
  return <div className="w-72 rounded-[var(--radius)] border border-border bg-surface p-2">{children}</div>;
}

function moveTreeNode(list: TreeNode[], { dragKey, dropKey, position }: TreeDropEvent): TreeNode[] {
  let dragged: TreeNode | null = null;
  const remove = (items: TreeNode[]): TreeNode[] =>
    items.reduce<TreeNode[]>((acc, item) => {
      if (item.key === dragKey) {
        dragged = item;
        return acc;
      }
      acc.push(item.children ? { ...item, children: remove(item.children) } : item);
      return acc;
    }, []);
  const pruned = remove(list);
  if (!dragged) return list;
  const insert = (items: TreeNode[]): TreeNode[] =>
    items.flatMap((item) => {
      if (item.key === dropKey) {
        if (position === "before") return [dragged!, item];
        if (position === "after") return [item, dragged!];
        return [{ ...item, children: [...(item.children ?? []), dragged!] }];
      }
      return [item.children ? { ...item, children: insert(item.children) } : item];
    });
  return insert(pruned);
}

function DraggableTreeDemo() {
  const [nodes, setNodes] = useState<TreeNode[]>(NODES);
  return (
    <Box>
      <Tree
        nodes={nodes}
        defaultExpandedKeys={["design", "components", "form"]}
        draggable
        onDrop={(e) => setNodes((prev) => moveTreeNode(prev, e))}
      />
    </Box>
  );
}

const VIRTUAL_NODES: TreeNode[] = Array.from({ length: 10 }, (_, g) => ({
  key: `dept-${g}`,
  label: `部门 ${g + 1}`,
  icon: <Folder />,
  children: Array.from({ length: 20 }, (_, i) => ({
    key: `dept-${g}-member-${i}`,
    label: `成员 ${g + 1}-${i + 1}`,
  })),
}));

export const treeShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "单选高亮 + 方向键导航；defaultExpandedKeys 控制初始展开枝。",
      code: `<Tree
  nodes={nodes}
  defaultExpandedKeys={["design", "components"]}
  defaultSelectedKeys={["theme"]}
/>`,
      render: () => (
        <Box>
          <Tree nodes={NODES} defaultExpandedKeys={["design", "components"]} defaultSelectedKeys={["theme"]} />
        </Box>
      ),
    },
    {
      title: "复选",
      description: "checkable 开启父子级联勾选，半选自动呈 indeterminate。",
      code: `<Tree
  nodes={nodes}
  checkable
  defaultExpandedKeys={["design", "components", "form"]}
  defaultCheckedKeys={["tokens"]}
/>`,
      render: () => (
        <Box>
          <Tree nodes={NODES} checkable defaultExpandedKeys={["design", "components", "form"]} defaultCheckedKeys={["tokens"]} />
        </Box>
      ),
    },
    {
      title: "连接线",
      description: "showLine 显示层级连接线，结构层次更清晰。",
      code: `<Tree nodes={nodes} showLine defaultExpandedKeys={["components", "form"]} />`,
      render: () => (
        <Box>
          <Tree nodes={NODES} showLine defaultExpandedKeys={["components", "form"]} />
        </Box>
      ),
    },
    {
      title: "树内搜索",
      description: "searchable 提供搜索框，命中节点高亮、祖先路径自动展开。",
      code: `<Tree nodes={nodes} searchable searchPlaceholder="搜索组件" />`,
      render: () => (
        <Box>
          <Tree nodes={NODES} searchable searchPlaceholder="搜索组件" />
        </Box>
      ),
    },
    {
      title: "仅箭头展开（父节点可选）",
      description: "expandTrigger=\"icon\" 将展开收起限定在左侧箭头，点击父节点整行即可选中目录或分类。",
      code: `<Tree
  nodes={nodes}
  expandTrigger="icon"
  defaultExpandedKeys={["design", "components"]}
  defaultSelectedKeys={["components"]}
/>`,
      render: () => (
        <Box>
          <Tree
            nodes={NODES}
            expandTrigger="icon"
            defaultExpandedKeys={["design", "components"]}
            defaultSelectedKeys={["components"]}
          />
        </Box>
      ),
    },
    {
      title: "拖拽排序",
      description: "draggable + onDrop 开启原生拖拽，支持放至目标节点的上方、下方或内部（禁用节点不可拖放）。",
      code: `const [nodes, setNodes] = useState(initialNodes);

<Tree
  nodes={nodes}
  defaultExpandedKeys={["design", "components", "form"]}
  draggable
  onDrop={(e) => setNodes((prev) => moveTreeNode(prev, e))}
/>`,
      render: () => <DraggableTreeDemo />,
    },
    {
      title: "虚拟滚动",
      description: "virtual 开启大数据量虚拟滚动（平铺渲染），适合数百上千节点的权限树或组织树。",
      code: `<Tree
  nodes={largeNodes}
  defaultExpandedKeys={["dept-0", "dept-1"]}
  virtual={{ height: 220 }}
/>`,
      render: () => (
        <Box>
          <Tree nodes={VIRTUAL_NODES} defaultExpandedKeys={["dept-0", "dept-1"]} virtual={{ height: 220 }} />
        </Box>
      ),
    },
  ],
  controls: [
    { prop: "checkable", type: "boolean", defaultValue: false, label: "checkable（复选）" },
    { prop: "showLine", type: "boolean", defaultValue: false, label: "showLine（连接线）" },
    { prop: "searchable", type: "boolean", defaultValue: false, label: "searchable（搜索）" },
    {
      prop: "expandTrigger",
      type: "select",
      options: ["row", "icon"],
      defaultValue: "row",
      label: "expandTrigger（展开触发）",
    },
  ],
  states: [
    {
      name: "默认（单选 · 展开两枝）",
      render: () => (
        <Box>
          <Tree nodes={NODES} defaultExpandedKeys={["design", "components"]} defaultSelectedKeys={["theme"]} />
        </Box>
      ),
    },
    {
      name: "checkable（父子级联半选）",
      render: () => (
        <Box>
          <Tree nodes={NODES} checkable defaultExpandedKeys={["design", "components", "form"]} defaultCheckedKeys={["tokens"]} />
        </Box>
      ),
    },
    {
      name: "showLine（连接线）",
      render: () => (
        <Box>
          <Tree nodes={NODES} showLine defaultExpandedKeys={["components", "form"]} />
        </Box>
      ),
    },
    {
      name: "searchable（树内搜索）",
      render: () => (
        <Box>
          <Tree nodes={NODES} searchable searchPlaceholder="搜索组件" />
        </Box>
      ),
    },
  ],
  renderWithProps: (p) => (
    <Box>
      <Tree
        nodes={NODES}
        defaultExpandedKeys={["design", "components"]}
        defaultSelectedKeys={["theme"]}
        checkable={p.checkable as boolean}
        showLine={p.showLine as boolean}
        searchable={p.searchable as boolean}
        expandTrigger={(p.expandTrigger as "row" | "icon") ?? "row"}
      />
    </Box>
  ),
  toCode: (p) =>
    `<Tree\n  nodes={nodes}\n  defaultExpandedKeys={["design", "components"]}${p.checkable ? "\n  checkable" : ""}${p.showLine ? "\n  showLine" : ""}${p.searchable ? "\n  searchable" : ""}${p.expandTrigger === "icon" ? '\n  expandTrigger="icon"' : ""}\n/>`,
};
