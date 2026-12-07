/** @jsxImportSource ../../../lib/fixture-jsx */
"use client";

// 中后台页头区块 —— 基于 PageHeader 组件，含面包屑 + 大标题 + 副标题 + 状态 Tag + 右侧操作区。
// 复制后改：breadcrumbs 路径、title/subTitle 文案、操作按钮 onClick。

import { Breadcrumb, Button, PageHeader, Tag, toast } from "@hulianui/ui";
import { Download, Plus } from "lucide-react";

const breadcrumbs = [
  { label: "工作台", href: "#" },
  { label: "客户管理", href: "#" },
  { label: "客户列表" },
];

export function PageHeaderBlock() {
  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader
        breadcrumb={<Breadcrumb items={breadcrumbs} />}
        title="客户列表"
        subTitle="管理全部客户档案，跟进商机进展与成交记录。"
        tags={
          <Tag tone="brand" variant="soft" size="sm" dot>
            跟进中 · 24
          </Tag>
        }
        extra={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => toast({ title: "正在导出客户列表（演示）", tone: "info" })}
            >
              <Download className="size-4" aria-hidden />
              导出
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => toast({ title: "打开新建客户表单（演示）", tone: "info" })}
            >
              <Plus className="size-4" aria-hidden />
              新建客户
            </Button>
          </>
        }
      />
    </div>
  );
}
