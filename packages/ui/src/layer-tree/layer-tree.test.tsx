import { describe, it, expect, vi, afterEach } from "vitest";
import { render, fireEvent, cleanup } from "@testing-library/react";
import { useState } from "react";
import { LayerTree } from "./layer-tree";
import {
  collectExpandableIds,
  collectLayerIds,
  flattenVisibleLayers,
  moveLayerNode,
  updateLayerNode,
} from "./layer-tree-core";
import type { LayerNode } from "./layer-tree.types";

afterEach(cleanup);

const SAMPLE_TREE: LayerNode[] = [
  {
    id: "frame-cover",
    name: "封面画板",
    type: "frame",
    children: [
      { id: "bg-aurora", name: "极光背景", type: "shape", locked: true },
      {
        id: "group-header",
        name: "标题组",
        type: "group",
        children: [
          { id: "title", name: "主标题", type: "text" },
          { id: "subtitle", name: "副标题", type: "text", visible: false },
        ],
      },
      { id: "chart-q4", name: "Q4 趋势图", type: "chart" },
    ],
  },
  { id: "footer-logo", name: "品牌徽标", type: "vector" },
];

describe("layer-tree-core", () => {
  it("flattenVisibleLayers 按展开态扁平化，并向下传递祖先隐藏/锁定态", () => {
    const tree: LayerNode[] = [
      {
        id: "g1",
        name: "分组一",
        type: "group",
        visible: false,
        locked: true,
        children: [
          { id: "c1", name: "子节点一", type: "text" },
          { id: "c2", name: "子节点二", type: "image", visible: true, locked: false },
        ],
      },
      { id: "leaf", name: "独立图层", type: "shape" },
    ];

    const expanded = flattenVisibleLayers(tree, ["g1"]);
    expect(expanded.map((r) => r.node.id)).toEqual(["g1", "c1", "c2", "leaf"]);
    expect(expanded[0]).toMatchObject({
      depth: 0,
      parentId: null,
      hasChildren: true,
      effectiveVisible: false,
      effectiveLocked: true,
    });
    expect(expanded[1]).toMatchObject({
      depth: 1,
      parentId: "g1",
      hasChildren: false,
      effectiveVisible: false,
      effectiveLocked: true,
    });
    expect(expanded[3]).toMatchObject({
      depth: 0,
      parentId: null,
      hasChildren: false,
      effectiveVisible: true,
      effectiveLocked: false,
    });

    const collapsed = flattenVisibleLayers(tree, new Set<string>());
    expect(collapsed.map((r) => r.node.id)).toEqual(["g1", "leaf"]);
  });

  it("collectLayerIds 与 collectExpandableIds 按深度优先收集 id", () => {
    expect(collectLayerIds(SAMPLE_TREE)).toEqual([
      "frame-cover",
      "bg-aurora",
      "group-header",
      "title",
      "subtitle",
      "chart-q4",
      "footer-logo",
    ]);
    expect(collectExpandableIds(SAMPLE_TREE)).toEqual([
      "frame-cover",
      "group-header",
    ]);
  });

  it("updateLayerNode 不可变更新深层节点，未命中保持原引用", () => {
    const next = updateLayerNode(SAMPLE_TREE, "title", (n) => ({
      ...n,
      name: "新主标题",
    }));
    expect(next).not.toBe(SAMPLE_TREE);
    expect(next[0].children?.[1].children?.[0].name).toBe("新主标题");
    // 原树未受影响
    expect(SAMPLE_TREE[0].children?.[1].children?.[0].name).toBe("主标题");
    // 未命中分支结构共享
    expect(next[1]).toBe(SAMPLE_TREE[1]);

    const same = updateLayerNode(SAMPLE_TREE, "not-exist", (n) => ({
      ...n,
      name: "x",
    }));
    expect(same).toBe(SAMPLE_TREE);
  });

  it("moveLayerNode 支持 before / after / inside，并阻止自环与非法入组", () => {
    // before：将 footer-logo 移到 bg-aurora 之前
    const movedBefore = moveLayerNode(SAMPLE_TREE, "footer-logo", "bg-aurora", "before");
    expect(movedBefore.map((n) => n.id)).toEqual(["frame-cover"]);
    expect(movedBefore[0].children?.map((n) => n.id)).toEqual([
      "footer-logo",
      "bg-aurora",
      "group-header",
      "chart-q4",
    ]);

    // after：将 bg-aurora 移到 chart-q4 之后
    const movedAfter = moveLayerNode(SAMPLE_TREE, "bg-aurora", "chart-q4", "after");
    expect(movedAfter[0].children?.map((n) => n.id)).toEqual([
      "group-header",
      "chart-q4",
      "bg-aurora",
    ]);

    // inside：将 chart-q4 拖入 group-header 内
    const movedInside = moveLayerNode(SAMPLE_TREE, "chart-q4", "group-header", "inside");
    expect(movedInside[0].children?.map((n) => n.id)).toEqual([
      "bg-aurora",
      "group-header",
    ]);
    expect(movedInside[0].children?.[1].children?.map((n) => n.id)).toEqual([
      "title",
      "subtitle",
      "chart-q4",
    ]);

    // 阻止拖到自身
    expect(moveLayerNode(SAMPLE_TREE, "group-header", "group-header", "after")).toBe(
      SAMPLE_TREE,
    );

    // 阻止拖到自身后代（循环引用）
    expect(moveLayerNode(SAMPLE_TREE, "frame-cover", "title", "before")).toBe(
      SAMPLE_TREE,
    );
    expect(moveLayerNode(SAMPLE_TREE, "group-header", "subtitle", "inside")).toBe(
      SAMPLE_TREE,
    );

    // 非容器叶子节点不允许 inside 拖入
    expect(moveLayerNode(SAMPLE_TREE, "footer-logo", "title", "inside")).toBe(
      SAMPLE_TREE,
    );
  });
});

describe("LayerTree（#432）", () => {
  it("渲染完整树结构、语义属性、图标类型与空态", () => {
    const allTypes: LayerNode[] = [
      { id: "n1", name: "分组", type: "group", children: [{ id: "n2", name: "文本", type: "text" }] },
      { id: "n3", name: "图片", type: "image" },
      { id: "n4", name: "形状", type: "shape" },
      { id: "n5", name: "图表", type: "chart" },
      { id: "n6", name: "代码", type: "html" },
      { id: "n7", name: "矢量", type: "vector" },
      { id: "n8", name: "媒体", type: "media" },
      { id: "n9", name: "画板", type: "frame" },
    ];
    const { container, rerender } = render(
      <LayerTree layers={allTypes} defaultSelectedIds={["n2"]} hoveredId="n3" />,
    );

    const tree = container.querySelector('[data-slot="layer-tree"]');
    expect(tree?.getAttribute("role")).toBe("tree");
    expect(tree?.getAttribute("aria-label")).toBe("图层列表");

    const rows = container.querySelectorAll('[role="treeitem"]');
    expect(rows.length).toBe(9);

    const groupRow = container.querySelector('[data-layer-id="n1"]')!;
    expect(groupRow.getAttribute("aria-expanded")).toBe("true");
    expect(groupRow.getAttribute("aria-level")).toBe("1");

    const childRow = container.querySelector('[data-layer-id="n2"]')!;
    expect(childRow.getAttribute("aria-level")).toBe("2");
    expect(childRow.getAttribute("aria-selected")).toBe("true");
    expect(childRow.hasAttribute("data-selected")).toBe(true);

    const hoveredRow = container.querySelector('[data-layer-id="n3"]')!;
    expect(hoveredRow.hasAttribute("data-hovered")).toBe(true);

    rerender(<LayerTree layers={[]} />);
    expect(container.querySelector('[data-slot="layer-tree-empty"]')?.textContent).toBe(
      "暂无图层",
    );

    rerender(<LayerTree layers={[]} emptyText="画布还没有元素" />);
    expect(container.querySelector('[data-slot="layer-tree-empty"]')?.textContent).toBe(
      "画布还没有元素",
    );
  });

  it("支持单击、Ctrl/⌘ 多选切换与 Shift 区间选择", () => {
    const onSelectionChange = vi.fn();
    const { container } = render(
      <LayerTree layers={SAMPLE_TREE} onSelectionChange={onSelectionChange} />,
    );

    const getRow = (id: string) =>
      container.querySelector(`[data-layer-id="${id}"]`) as HTMLElement;

    // 单击
    fireEvent.click(getRow("bg-aurora"));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["bg-aurora"]);
    expect(getRow("bg-aurora").getAttribute("aria-selected")).toBe("true");

    // Ctrl 加选
    fireEvent.click(getRow("chart-q4"), { ctrlKey: true });
    expect(onSelectionChange).toHaveBeenLastCalledWith(["bg-aurora", "chart-q4"]);

    // Meta(⌘) 取消其中一个
    fireEvent.click(getRow("bg-aurora"), { metaKey: true });
    expect(onSelectionChange).toHaveBeenLastCalledWith(["chart-q4"]);

    // 重新单击设锚点，再 Shift 区间选
    fireEvent.click(getRow("bg-aurora"));
    fireEvent.click(getRow("subtitle"), { shiftKey: true });
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      "bg-aurora",
      "group-header",
      "title",
      "subtitle",
    ]);
  });

  it("悬停行触发 onHoverChange，离开容器清空悬停", () => {
    const onHoverChange = vi.fn();
    const { container } = render(
      <LayerTree layers={SAMPLE_TREE} onHoverChange={onHoverChange} />,
    );
    const tree = container.querySelector('[data-slot="layer-tree"]') as HTMLElement;
    const row = container.querySelector('[data-layer-id="title"]') as HTMLElement;

    fireEvent.mouseEnter(row);
    expect(onHoverChange).toHaveBeenLastCalledWith("title");
    expect(row.hasAttribute("data-hovered")).toBe(true);

    fireEvent.mouseLeave(tree);
    expect(onHoverChange).toHaveBeenLastCalledWith(null);
  });

  it("支持展开/折叠分组按钮与受控 expandedIds", () => {
    const onExpandedChange = vi.fn();
    const { container } = render(
      <LayerTree layers={SAMPLE_TREE} onExpandedChange={onExpandedChange} />,
    );
    expect(container.querySelector('[data-layer-id="title"]')).toBeTruthy();

    const groupRow = container.querySelector('[data-layer-id="group-header"]') as HTMLElement;
    const toggleBtn = groupRow.querySelector('[data-slot="layer-tree-toggle"]') as HTMLButtonElement;
    fireEvent.click(toggleBtn);

    expect(onExpandedChange).toHaveBeenCalledWith(["frame-cover"]);
    expect(container.querySelector('[data-layer-id="title"]')).toBeNull();
    expect(groupRow.getAttribute("aria-expanded")).toBe("false");

    // 再次展开
    fireEvent.click(toggleBtn);
    expect(container.querySelector('[data-layer-id="title"]')).toBeTruthy();
  });

  it("显隐与锁定按钮同时回调独立事件与 onLayersChange，隐藏/锁定时常驻显示", () => {
    const onToggleVisible = vi.fn();
    const onToggleLocked = vi.fn();

    function Controlled() {
      const [layers, setLayers] = useState<LayerNode[]>(SAMPLE_TREE);
      return (
        <LayerTree
          layers={layers}
          onLayersChange={setLayers}
          onToggleVisible={onToggleVisible}
          onToggleLocked={onToggleLocked}
        />
      );
    }

    const { container } = render(<Controlled />);

    // 初始隐藏与锁定状态标记
    const subtitleRow = container.querySelector('[data-layer-id="subtitle"]')!;
    expect(subtitleRow.hasAttribute("data-hidden")).toBe(true);
    const subtitleEye = subtitleRow.querySelector('[data-slot="layer-tree-visible"]')!;
    expect(subtitleEye.className).toContain("opacity-100");

    const bgRow = container.querySelector('[data-layer-id="bg-aurora"]')!;
    expect(bgRow.hasAttribute("data-locked")).toBe(true);
    const bgLock = bgRow.querySelector('[data-slot="layer-tree-lock"]')!;
    expect(bgLock.className).toContain("opacity-100");

    // 点击隐藏 title
    const titleRow = container.querySelector('[data-layer-id="title"]')!;
    const titleEye = titleRow.querySelector('[data-slot="layer-tree-visible"]') as HTMLButtonElement;
    fireEvent.click(titleEye);
    expect(onToggleVisible).toHaveBeenCalledWith("title", false);
    expect(container.querySelector('[data-layer-id="title"]')?.hasAttribute("data-hidden")).toBe(
      true,
    );

    // 点击锁定 title
    const titleLock = titleRow.querySelector('[data-slot="layer-tree-lock"]') as HTMLButtonElement;
    fireEvent.click(titleLock);
    expect(onToggleLocked).toHaveBeenCalledWith("title", true);
    expect(container.querySelector('[data-layer-id="title"]')?.hasAttribute("data-locked")).toBe(
      true,
    );
  });

  it("支持双击与 F2 行内重命名（Enter/Blur 提交，Esc 取消）", () => {
    const onRename = vi.fn();

    function Controlled() {
      const [layers, setLayers] = useState<LayerNode[]>(SAMPLE_TREE);
      return (
        <LayerTree layers={layers} onLayersChange={setLayers} onRename={onRename} />
      );
    }

    const { container } = render(<Controlled />);
    const titleRow = container.querySelector('[data-layer-id="title"]') as HTMLElement;
    const nameEl = titleRow.querySelector('[data-slot="layer-tree-name"]') as HTMLElement;

    // 双击进入重命名并按 Enter 确认
    fireEvent.doubleClick(nameEl);
    const input = container.querySelector(
      '[data-slot="layer-tree-rename-input"]',
    ) as HTMLInputElement;
    expect(input).toBeTruthy();
    expect(input.value).toBe("主标题");

    fireEvent.change(input, { target: { value: "年度发布会主标题" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onRename).toHaveBeenCalledWith("title", "年度发布会主标题");
    expect(
      container.querySelector('[data-layer-id="title"] [data-slot="layer-tree-name"]')
        ?.textContent,
    ).toBe("年度发布会主标题");

    // 按 F2 进入重命名并按 Escape 取消
    fireEvent.keyDown(container.querySelector('[data-layer-id="title"]')!, { key: "F2" });
    const input2 = container.querySelector(
      '[data-slot="layer-tree-rename-input"]',
    ) as HTMLInputElement;
    fireEvent.change(input2, { target: { value: "不应生效" } });
    fireEvent.keyDown(input2, { key: "Escape" });

    expect(onRename).toHaveBeenCalledTimes(1);
    expect(
      container.querySelector('[data-layer-id="title"] [data-slot="layer-tree-name"]')
        ?.textContent,
    ).toBe("年度发布会主标题");

    // 失焦提交非空文案
    fireEvent.doubleClick(
      container.querySelector('[data-layer-id="title"] [data-slot="layer-tree-name"]')!,
    );
    const input3 = container.querySelector(
      '[data-slot="layer-tree-rename-input"]',
    ) as HTMLInputElement;
    fireEvent.change(input3, { target: { value: "失焦更新标题" } });
    fireEvent.blur(input3);
    expect(onRename).toHaveBeenLastCalledWith("title", "失焦更新标题");
  });

  it("支持 HTML5 拖拽重排（before / inside / after）与自环拦截", () => {
    const onMove = vi.fn();

    function Controlled() {
      const [layers, setLayers] = useState<LayerNode[]>(SAMPLE_TREE);
      return <LayerTree layers={layers} onLayersChange={setLayers} onMove={onMove} />;
    }

    const { container } = render(<Controlled />);

    const mockRect = (el: HTMLElement) => {
      vi.spyOn(el, "getBoundingClientRect").mockReturnValue({
        top: 100,
        bottom: 128,
        left: 0,
        right: 240,
        width: 240,
        height: 28,
        x: 0,
        y: 100,
        toJSON: () => {},
      });
    };

    const dispatchDrag = (el: HTMLElement, type: "dragover" | "drop", clientY: number) => {
      const ev = new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        clientY,
      });
      fireEvent(el, ev);
    };

    // 1. 拖 chart-q4 到 group-header 中间 50% -> inside
    const chartRow = container.querySelector('[data-layer-id="chart-q4"]') as HTMLElement;
    const groupRow = container.querySelector('[data-layer-id="group-header"]') as HTMLElement;
    mockRect(groupRow);

    fireEvent.dragStart(chartRow);
    dispatchDrag(groupRow, "dragover", 102); // < 25% on group -> before
    expect(groupRow.getAttribute("data-drop-position")).toBe("before");
    dispatchDrag(groupRow, "dragover", 126); // > 75% on group -> after
    expect(groupRow.getAttribute("data-drop-position")).toBe("after");
    dispatchDrag(groupRow, "dragover", 114); // middle 50% on group -> inside
    expect(groupRow.getAttribute("data-drop-position")).toBe("inside");
    dispatchDrag(groupRow, "drop", 114);

    expect(onMove).toHaveBeenLastCalledWith(
      expect.objectContaining({
        dragId: "chart-q4",
        targetId: "group-header",
        position: "inside",
      }),
    );

    // 2. 拖 footer-logo 到 bg-aurora（叶子节点 50/50 划分 before / after）
    const footerRow = container.querySelector('[data-layer-id="footer-logo"]') as HTMLElement;
    const bgRow = container.querySelector('[data-layer-id="bg-aurora"]') as HTMLElement;
    mockRect(bgRow);

    fireEvent.dragStart(footerRow);
    dispatchDrag(bgRow, "dragover", 122); // >= 50% on leaf -> after
    expect(bgRow.getAttribute("data-drop-position")).toBe("after");
    dispatchDrag(bgRow, "dragover", 102); // < 50% on leaf -> before
    expect(bgRow.getAttribute("data-drop-position")).toBe("before");
    dispatchDrag(bgRow, "drop", 102);

    expect(onMove).toHaveBeenLastCalledWith(
      expect.objectContaining({
        dragId: "footer-logo",
        targetId: "bg-aurora",
        position: "before",
      }),
    );

    // 3. 阻止把父分组拖入自己的后代
    const callsBefore = onMove.mock.calls.length;
    const frameRow = container.querySelector('[data-layer-id="frame-cover"]') as HTMLElement;
    const titleRow = container.querySelector('[data-layer-id="title"]') as HTMLElement;
    mockRect(titleRow);

    fireEvent.dragStart(frameRow);
    dispatchDrag(titleRow, "dragover", 114);
    expect(titleRow.getAttribute("data-drop-position")).toBeNull();
    dispatchDrag(titleRow, "drop", 114);
    expect(onMove.mock.calls.length).toBe(callsBefore);
  });

  it("支持键盘导航（ArrowDown / ArrowUp / ArrowLeft / ArrowRight / F2）", () => {
    const onSelectionChange = vi.fn();
    const { container } = render(
      <LayerTree
        layers={SAMPLE_TREE}
        defaultSelectedIds={["frame-cover"]}
        onSelectionChange={onSelectionChange}
      />,
    );

    const getRow = (id: string) =>
      container.querySelector(`[data-layer-id="${id}"]`) as HTMLElement;

    // ArrowDown 移到下一行 bg-aurora
    fireEvent.keyDown(getRow("frame-cover"), { key: "ArrowDown" });
    expect(onSelectionChange).toHaveBeenLastCalledWith(["bg-aurora"]);

    // ArrowDown 移到 group-header
    fireEvent.keyDown(getRow("bg-aurora"), { key: "ArrowDown" });
    expect(onSelectionChange).toHaveBeenLastCalledWith(["group-header"]);

    // ArrowLeft 折叠已展开的 group-header
    fireEvent.keyDown(getRow("group-header"), { key: "ArrowLeft" });
    expect(getRow("group-header").getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector('[data-layer-id="title"]')).toBeNull();

    // ArrowRight 展开 group-header
    fireEvent.keyDown(getRow("group-header"), { key: "ArrowRight" });
    expect(getRow("group-header").getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector('[data-layer-id="title"]')).toBeTruthy();

    // ArrowUp 回到 bg-aurora
    fireEvent.keyDown(getRow("group-header"), { key: "ArrowUp" });
    expect(onSelectionChange).toHaveBeenLastCalledWith(["bg-aurora"]);
  });

  it("支持 renderIcon、renderActions、labels 与 readOnly", () => {
    const onRename = vi.fn();
    const onToggleVisible = vi.fn();
    const onToggleLocked = vi.fn();
    const onMove = vi.fn();

    const { container } = render(
      <LayerTree
        layers={SAMPLE_TREE}
        readOnly
        onRename={onRename}
        onToggleVisible={onToggleVisible}
        onToggleLocked={onToggleLocked}
        onMove={onMove}
        labels={{ tree: "Layers", hide: "Hide layer" }}
        renderIcon={(node) => <span data-custom-icon={node.id}>*</span>}
        renderActions={(node) => <span data-custom-action={node.id}>tag</span>}
      />,
    );

    expect(container.querySelector('[data-slot="layer-tree"]')?.getAttribute("aria-label")).toBe(
      "Layers",
    );
    expect(container.querySelector('[data-custom-icon="title"]')).toBeTruthy();
    expect(container.querySelector('[data-custom-action="title"]')).toBeTruthy();

    const titleRow = container.querySelector('[data-layer-id="title"]') as HTMLElement;
    expect(titleRow.getAttribute("draggable")).toBe("false");

    // readOnly 下双击重命名、显隐、锁定均不触发
    fireEvent.doubleClick(titleRow.querySelector('[data-slot="layer-tree-name"]')!);
    expect(container.querySelector('[data-slot="layer-tree-rename-input"]')).toBeNull();

    fireEvent.click(titleRow.querySelector('[data-slot="layer-tree-visible"]')!);
    fireEvent.click(titleRow.querySelector('[data-slot="layer-tree-lock"]')!);
    expect(onToggleVisible).not.toHaveBeenCalled();
    expect(onToggleLocked).not.toHaveBeenCalled();
    expect(onRename).not.toHaveBeenCalled();
  });
});
