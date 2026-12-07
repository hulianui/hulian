"use client";
import { useState } from "react";
import { Folder } from "lucide-react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Tree } from "../../../../packages/ui/src/tree/tree";
import type { TreeNode } from "../../../../packages/ui/src/tree/tree-core";
import type { TreeDropEvent } from "../../../../packages/ui/src/tree/tree.types";
const NODES: TreeNode[] = [
    {
        key: "design",
        label: "Design",
        icon: <Folder />,
        children: [
            { key: "tokens", label: "Tokens" },
            { key: "theme", label: "Theme" },
            { key: "motion", label: "Animation", disabled: true },
        ],
    },
    {
        key: "components",
        label: "Components",
        icon: <Folder />,
        children: [
            {
                key: "form",
                label: "Form",
                children: [
                    { key: "input", label: "Input" },
                    { key: "select", label: "Select" },
                ],
            },
            {
                key: "feedback",
                label: "Feedback",
                children: [
                    { key: "alert", label: "Alert" },
                    { key: "toast", label: "Toast" },
                ],
            },
        ],
    },
    { key: "docs", label: "Documentation" },
];
function Box({ children }: {
    children: React.ReactNode;
}) {
    return <div className="w-72 rounded-[var(--radius)] border border-border bg-surface p-2">{children}</div>;
}
function moveTreeNode(list: TreeNode[], { dragKey, dropKey, position }: TreeDropEvent): TreeNode[] {
    let dragged: TreeNode | null = null;
    const remove = (items: TreeNode[]): TreeNode[] => items.reduce<TreeNode[]>((acc, item) => {
        if (item.key === dragKey) {
            dragged = item;
            return acc;
        }
        acc.push(item.children ? { ...item, children: remove(item.children) } : item);
        return acc;
    }, []);
    const pruned = remove(list);
    if (!dragged)
        return list;
    const insert = (items: TreeNode[]): TreeNode[] => items.flatMap((item) => {
        if (item.key === dropKey) {
            if (position === "before")
                return [dragged!, item];
            if (position === "after")
                return [item, dragged!];
            return [{ ...item, children: [...(item.children ?? []), dragged!] }];
        }
        return [item.children ? { ...item, children: insert(item.children) } : item];
    });
    return insert(pruned);
}
function DraggableTreeDemo() {
    const [nodes, setNodes] = useState<TreeNode[]>(NODES);
    return (<Box>
      <Tree nodes={nodes} defaultExpandedKeys={["design", "components", "form"]} draggable onDrop={(e) => setNodes((prev) => moveTreeNode(prev, e))}/>
    </Box>);
}
const VIRTUAL_NODES: TreeNode[] = Array.from({ length: 10 }, (_, g) => ({
    key: `dept-${g}`,
    label: `Department ${g + 1}`,
    icon: <Folder />,
    children: Array.from({ length: 20 }, (_, i) => ({
        key: `dept-${g}-member-${i}`,
        label: `Member ${g + 1}-${i + 1}`,
    })),
}));
export const treeShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Radio highlight + arrow key navigation; defaultExpandedKeys controls the initial expansion of branches.",
            code: `<Tree
  nodes={nodes}
  defaultExpandedKeys={["design", "components"]}
  defaultSelectedKeys={["theme"]}
/>`,
            render: () => (<Box>
          <Tree nodes={NODES} defaultExpandedKeys={["design", "components"]} defaultSelectedKeys={["theme"]}/>
        </Box>),
        },
        {
            title: "Check",
            description: "checkable Turn on the parent-child cascade check, and half-select will automatically show indeterminate.",
            code: `<Tree
  nodes={nodes}
  checkable
  defaultExpandedKeys={["design", "components", "form"]}
  defaultCheckedKeys={["tokens"]}
/>`,
            render: () => (<Box>
          <Tree nodes={NODES} checkable defaultExpandedKeys={["design", "components", "form"]} defaultCheckedKeys={["tokens"]}/>
        </Box>),
        },
        {
            title: "Connecting cable",
            description: "showLine displays hierarchical connection lines, making the structure hierarchy clearer.",
            code: `<Tree nodes={nodes} showLine defaultExpandedKeys={["components", "form"]} />`,
            render: () => (<Box>
          <Tree nodes={NODES} showLine defaultExpandedKeys={["components", "form"]}/>
        </Box>),
        },
        {
            title: "Search within the tree",
            description: "searchable provides a search box, where hit nodes are highlighted and ancestor paths are automatically expanded.",
            code: `<Tree nodes={nodes} searchable searchPlaceholder="Search component" />`,
            render: () => (<Box>
          <Tree nodes={NODES} searchable searchPlaceholder="Search component"/>
        </Box>),
        },
        {
            title: "Expand by icon only (selectable parents)",
            description: "expandTrigger=\"icon\" restricts expand/collapse to the left arrow so clicking a parent row selects the folder or category.",
            code: `<Tree
  nodes={nodes}
  expandTrigger="icon"
  defaultExpandedKeys={["design", "components"]}
  defaultSelectedKeys={["components"]}
/>`,
            render: () => (<Box>
          <Tree nodes={NODES} expandTrigger="icon" defaultExpandedKeys={["design", "components"]} defaultSelectedKeys={["components"]}/>
        </Box>),
        },
        {
            title: "Drag-and-drop sorting",
            description: "Enable native drag-and-drop with draggable + onDrop, supporting dropping above, below, or inside target nodes (disabled nodes cannot be dragged or dropped onto).",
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
            title: "Virtual scrolling",
            description: "virtual enables virtual scrolling (flattened rendering) for large datasets, ideal for permission or org trees with hundreds or thousands of nodes.",
            code: `<Tree
  nodes={largeNodes}
  defaultExpandedKeys={["dept-0", "dept-1"]}
  virtual={{ height: 220 }}
/>`,
            render: () => (<Box>
          <Tree nodes={VIRTUAL_NODES} defaultExpandedKeys={["dept-0", "dept-1"]} virtual={{ height: 220 }}/>
        </Box>),
        },
    ],
    controls: [
        { prop: "checkable", type: "boolean", defaultValue: false, label: "checkable (check)" },
        { prop: "showLine", type: "boolean", defaultValue: false, label: "showLine (connecting cable)" },
        { prop: "searchable", type: "boolean", defaultValue: false, label: "searchable (Search)" },
        {
            prop: "expandTrigger",
            type: "select",
            options: ["row", "icon"],
            defaultValue: "row",
            label: "expandTrigger (expand trigger)",
        },
    ],
    states: [
        {
            name: "Default (single choice\u00B7expand two branches)",
            render: () => (<Box>
          <Tree nodes={NODES} defaultExpandedKeys={["design", "components"]} defaultSelectedKeys={["theme"]}/>
        </Box>),
        },
        {
            name: "checkable (father-son cascade half selection)",
            render: () => (<Box>
          <Tree nodes={NODES} checkable defaultExpandedKeys={["design", "components", "form"]} defaultCheckedKeys={["tokens"]}/>
        </Box>),
        },
        {
            name: "showLine (connecting cable)",
            render: () => (<Box>
          <Tree nodes={NODES} showLine defaultExpandedKeys={["components", "form"]}/>
        </Box>),
        },
        {
            name: "searchable (Search within the tree)",
            render: () => (<Box>
          <Tree nodes={NODES} searchable searchPlaceholder="Search component"/>
        </Box>),
        },
    ],
    renderWithProps: (p) => (<Box>
      <Tree nodes={NODES} defaultExpandedKeys={["design", "components"]} defaultSelectedKeys={["theme"]} checkable={p.checkable as boolean} showLine={p.showLine as boolean} searchable={p.searchable as boolean} expandTrigger={(p.expandTrigger as "row" | "icon") ?? "row"}/>
    </Box>),
    toCode: (p) => `<Tree
  nodes={nodes}
  defaultExpandedKeys={["design", "components"]}${p.checkable ? "\n  checkable" : ""}${p.showLine ? "\n  showLine" : ""}${p.searchable ? "\n  searchable" : ""}${p.expandTrigger === "icon" ? "\n  expandTrigger=\"icon\"" : ""}
/>`,
};
