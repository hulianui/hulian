"use client";
import { useState } from "react";
import { Heading, Text, Tag, toast } from "@hulianui/ui";
import { ProductGridBlock } from "../../blocks/_blocks/product-grid.en";
const CATEGORIES = ["All", "Electronics", "Home and living", "Clothing, shoes and bags", "Beauty and personal care", "Food and groceries"];
export function ProductListPage() {
    const [activeIndex, setActiveIndex] = useState(0);
    return (<div className="bg-bg px-6 py-10">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-6 flex flex-col gap-3">
          <Heading level={1} size="2xl" weight="bold" className="text-foreground">
            All products
          </Heading>
          <Text tone="muted">Curated products, quality guaranteed · 8 items</Text>
          <div className="mt-1 flex flex-wrap gap-2" role="group" aria-label="Product category filter">
            {CATEGORIES.map((c, i) => {
            const active = i === activeIndex;
            return (<Tag key={c} render={<button type="button"/>} variant={active ? "solid" : "soft"} tone={active ? "brand" : "neutral"} aria-pressed={active} className="cursor-pointer" onClick={() => {
                    setActiveIndex(i);
                    toast({ title: c, description: "Demo: category filter updated.", tone: "info" });
                }}>
                  {c}
                </Tag>);
        })}
          </div>
        </div>
      </div>
      <ProductGridBlock />
    </div>);
}
