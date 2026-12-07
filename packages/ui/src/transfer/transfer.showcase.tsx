"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { Transfer } from "./transfer";
import type { TransferItem } from "./transfer.types";

// 权限分配场景：给某个角色勾选可访问的功能模块。
// 12 项足以让搜索真正过滤、让「全部移入/移出」一次搬动多项；
// 含一个已停用模块（disabled）演示：不可勾选、也不随「全部」移动。
const modules: TransferItem[] = [
  { key: "dashboard", label: "数据看板", description: "实时经营指标总览" },
  { key: "orders", label: "订单管理", description: "下单 / 退款 / 售后" },
  { key: "goods", label: "商品中心", description: "上下架与库存" },
  { key: "members", label: "会员管理", description: "等级 / 积分 / 标签" },
  { key: "coupon", label: "营销活动", description: "优惠券与满减" },
  { key: "finance", label: "财务对账", description: "流水与结算单" },
  { key: "logistics", label: "物流配送", description: "运单与配送区域" },
  { key: "review", label: "评价管理", description: "买家评价与回复" },
  { key: "report", label: "经营报表", description: "销量 / 复购 / 漏斗" },
  { key: "staff", label: "员工与权限", description: "角色与子账号" },
  { key: "message", label: "消息通知", description: "站内信与短信模板" },
  { key: "legacy", label: "旧版工单（已停用）", description: "迁移至新工单后冻结", disabled: true },
];

function Demo({
  searchable = false,
  showSelectAll = false,
  listHeight = 240,
  disabled = false,
}: {
  searchable?: boolean;
  showSelectAll?: boolean;
  listHeight?: number;
  disabled?: boolean;
}) {
  // 初始已授权：看板 / 订单 / 商品 —— 演示左右两侧都有足够内容可搬动。
  const [target, setTarget] = useState<string[]>(["dashboard", "orders", "goods"]);
  return (
    <Transfer
      dataSource={modules}
      targetKeys={target}
      onChange={setTarget}
      searchable={searchable}
      searchPlaceholder="搜索模块名"
      showSelectAll={showSelectAll}
      listHeight={listHeight}
      disabled={disabled}
      titles={["全部功能模块", "已授权"]}
    />
  );
}

export const transferShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "勾选左侧条目后用中间箭头移入/移出（›/‹ 移选中，»/« 全部）。非受控时用 defaultTargetKeys 设初始已选。",
      code: `<Transfer
  dataSource={modules}
  defaultTargetKeys={["dashboard", "orders", "goods"]}
  titles={["全部功能模块", "已授权"]}
  onChange={(target) => save(target)}
/>`,
      render: () => (
        <Transfer
          dataSource={modules}
          defaultTargetKeys={["dashboard", "orders", "goods"]}
          titles={["全部功能模块", "已授权"]}
        />
      ),
    },
    {
      title: "可搜索",
      description: "searchable 在两侧面板顶部各放一个搜索框，输入即按 label 过滤。",
      code: `<Transfer
  dataSource={modules}
  defaultTargetKeys={["dashboard"]}
  searchable
  searchPlaceholder="搜索模块名"
  titles={["全部功能模块", "已授权"]}
/>`,
      render: () => (
        <Transfer
          dataSource={modules}
          defaultTargetKeys={["dashboard"]}
          searchable
          searchPlaceholder="搜索模块名"
          titles={["全部功能模块", "已授权"]}
        />
      ),
    },
    {
      title: "标题栏全选（showSelectAll）",
      description: "在面板标题栏显示全选复选框，仅勾选当前过滤结果中的可用项。",
      code: `<Transfer
  dataSource={modules}
  defaultTargetKeys={["dashboard"]}
  searchable
  showSelectAll
  searchPlaceholder="搜索模块名"
  titles={["全部功能模块", "已授权"]}
/>`,
      render: () => (
        <Transfer
          dataSource={modules}
          defaultTargetKeys={["dashboard"]}
          searchable
          showSelectAll
          searchPlaceholder="搜索模块名"
          titles={["全部功能模块", "已授权"]}
        />
      ),
    },
    {
      title: "自定义列表高度（listHeight）",
      description: "通过 listHeight 调整面板列表区最大高度（默认 240px），适合条目较多的场景。",
      code: `<Transfer
  dataSource={modules}
  defaultTargetKeys={["dashboard", "orders", "goods"]}
  listHeight={360}
  titles={["全部功能模块", "已授权"]}
/>`,
      render: () => (
        <Transfer
          dataSource={modules}
          defaultTargetKeys={["dashboard", "orders", "goods"]}
          listHeight={360}
          titles={["全部功能模块", "已授权"]}
        />
      ),
    },
    {
      title: "整体禁用",
      description: "disabled 让两侧列表与移动按钮全失效。",
      code: `<Transfer dataSource={modules} defaultTargetKeys={["dashboard", "orders"]} disabled />`,
      render: () => (
        <Transfer dataSource={modules} defaultTargetKeys={["dashboard", "orders"]} disabled titles={["全部功能模块", "已授权"]} />
      ),
    },
  ],
  controls: [
    { prop: "searchable", type: "boolean", defaultValue: false },
    { prop: "showSelectAll", type: "boolean", defaultValue: false },
    { prop: "listHeight", type: "number", defaultValue: 240 },
    { prop: "disabled", type: "boolean", defaultValue: false },
  ],
  states: [
    { name: "权限分配（勾选后用中间箭头移入/移出，›/‹ 移选中，»/« 全部）", render: () => <Demo /> },
    { name: "可搜索（两侧各带搜索框，输入「管理」即筛出多模块）", render: () => <Demo searchable /> },
    { name: "标题栏全选", render: () => <Demo searchable showSelectAll /> },
    { name: "整体禁用（列表与按钮全失效）", render: () => <Demo disabled /> },
  ],
  renderWithProps: (p) => (
    <Demo
      searchable={Boolean(p.searchable)}
      showSelectAll={Boolean(p.showSelectAll)}
      listHeight={typeof p.listHeight === "number" ? p.listHeight : Number(p.listHeight) || 240}
      disabled={Boolean(p.disabled)}
    />
  ),
  toCode: (p) => {
    const height = typeof p.listHeight === "number" ? p.listHeight : Number(p.listHeight);
    return `<Transfer\n  dataSource={modules}\n  targetKeys={target}\n  onChange={setTarget}\n  titles={["全部功能模块", "已授权"]}${
      p.searchable ? "\n  searchable" : ""
    }${p.showSelectAll ? "\n  showSelectAll" : ""}${
      Number.isFinite(height) && height !== 240 ? `\n  listHeight={${height}}` : ""
    }${p.disabled ? "\n  disabled" : ""}\n/>`;
  },
};
