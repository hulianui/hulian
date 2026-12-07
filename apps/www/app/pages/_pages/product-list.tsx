/** @jsxImportSource ../../../lib/fixture-jsx */
"use client";

import { useState } from "react";
import { Heading, Text, Tag, toast } from "../../../lib/fixture-ui";
import { ProductGridBlock } from "../../blocks/_blocks/product-grid";

const CATEGORIES = ["全部", "数码电器", "家居生活", "服饰鞋包", "美妆个护", "食品生鲜"];

// 电商商品列表页 —— 频道标题 + 分类标签 + 商品网格，C 端选购的入口页范式。
export function ProductListPage() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="bg-bg px-6 py-10">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-6 flex flex-col gap-3">
          <Heading level={1} size="2xl" weight="bold" className="text-foreground">
            全部商品
          </Heading>
          <Text tone="muted">精选好物，品质保障 · 共 8 件商品</Text>
          <div className="mt-1 flex flex-wrap gap-2" role="group" aria-label="商品分类筛选">
            {CATEGORIES.map((c, i) => {
              const active = i === activeIndex;
              return (
                <Tag
                  key={c}
                  render={<button type="button" />}
                  variant={active ? "solid" : "soft"}
                  tone={active ? "brand" : "neutral"}
                  aria-pressed={active}
                  className="cursor-pointer"
                  onClick={() => {
                    setActiveIndex(i);
                    toast({ title: c, description: "演示环境：已切换分类筛选。", tone: "info" });
                  }}
                >
                  {c}
                </Tag>
              );
            })}
          </div>
        </div>
      </div>
      <ProductGridBlock />
    </div>
  );
}
