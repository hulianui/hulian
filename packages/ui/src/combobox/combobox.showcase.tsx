"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import {
  Combobox,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxContent,
  ComboboxItem,
  ComboboxChips,
  ComboboxChip,
} from "./combobox";
import type { ComboboxItemData } from "./combobox.types";
import { Link, Plus } from "../_icons";

type Size = "sm" | "md" | "lg";

const FRUITS: ComboboxItemData[] = [
  { value: "apple", label: "苹果 Apple" },
  { value: "banana", label: "香蕉 Banana" },
  { value: "cherry", label: "樱桃 Cherry" },
  { value: "durian", label: "榴莲 Durian" },
  { value: "grape", label: "葡萄 Grape" },
  { value: "lemon", label: "柠檬 Lemon" },
  { value: "mango", label: "芒果 Mango" },
  { value: "orange", label: "橙子 Orange" },
];

// 图4 范式：触发按钮 + 弹层内置搜索框。
function Demo({
  placeholder = "选择水果",
  searchPlaceholder = "搜索水果…",
  size = "md",
  disabled = false,
  invalid = false,
  defaultValue,
}: {
  placeholder?: string;
  searchPlaceholder?: string;
  size?: Size;
  disabled?: boolean;
  invalid?: boolean;
  defaultValue?: ComboboxItemData;
}) {
  return (
    <div className="w-60">
      <Combobox items={FRUITS} defaultValue={defaultValue} disabled={disabled}>
        <ComboboxTrigger size={size} placeholder={placeholder} invalid={invalid} />
        <ComboboxContent searchPlaceholder={searchPlaceholder}>
          {(item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

// 内联自动补全：输入框本身即可见字段，直接打字过滤（浮层锚到外壳、与字段等宽）。
function InlineDemo() {
  return (
    <div className="w-60">
      <Combobox items={FRUITS}>
        <ComboboxInput placeholder="搜索水果…" clearable />
        <ComboboxContent>
          {(item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

// 搜索框形态：左侧放大镜 + 去掉右侧 chevron，字段读起来才是「搜索」而不是「下拉选择」。
// aria-label 直接传给 ComboboxInput（落到内层 input）——不必再包一层 <label> + .sr-only。
const SearchGlyph = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

function SearchDemo() {
  return (
    <div className="w-60">
      <Combobox items={FRUITS}>
        <ComboboxInput
          size="sm"
          prefix={<SearchGlyph />}
          showChevron={false}
          placeholder="搜索水果"
          aria-label="搜索水果"
        />
        <ComboboxContent>
          {(item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

// #257：触发钮退化成一枚状态图标 —— 窄格子里唯一放得下的形态。
function IconTriggerDemo() {
  return (
    <Combobox items={FRUITS}>
      <ComboboxTrigger
        aria-label="绑定水果"
        showChevron={false}
        className="size-8 justify-center px-0"
      >
        {(value: ComboboxItemData | null) =>
          value == null ? (
            <Plus className="size-4 text-muted-foreground" />
          ) : (
            <Link className="size-4 text-primary" />
          )
        }
      </ComboboxTrigger>
      <ComboboxContent searchPlaceholder="搜索水果…">
        {(item) => (
          <ComboboxItem key={item.value} value={item}>
            {item.label}
          </ComboboxItem>
        )}
      </ComboboxContent>
    </Combobox>
  );
}

// 多选 chips：multiple 模式配合 ComboboxChips + ComboboxChip。
function MultipleDemo() {
  const [selected, setSelected] = useState<ComboboxItemData[]>([FRUITS[0], FRUITS[2]]);
  return (
    <div className="w-80">
      <Combobox multiple items={FRUITS} value={selected} onValueChange={setSelected}>
        <ComboboxChips placeholder={selected.length === 0 ? "选择多个水果…" : ""}>
          {selected.map((item) => (
            <ComboboxChip key={item.value}>{item.label}</ComboboxChip>
          ))}
        </ComboboxChips>
        <ComboboxContent>
          {(item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

// 自由输入创建新值：creatable + onCreate + createLabel。
function CreatableDemo() {
  const [items, setItems] = useState<ComboboxItemData[]>(FRUITS.slice(0, 5));
  const [value, setValue] = useState<ComboboxItemData | null>(null);
  return (
    <div className="w-64">
      <Combobox
        items={items}
        value={value}
        onValueChange={setValue}
        creatable
        createLabel={(input) => `新增水果 “${input}”`}
        onCreate={(input) => setItems((prev) => [...prev, { value: input, label: input }])}
      >
        <ComboboxInput placeholder="选择或直接输入新水果…" aria-label="选择或创建水果" clearable />
        <ComboboxContent>
          {(item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

// 浮层常驻 header 与 footer：不随选项列表滚动。
function HeaderFooterDemo() {
  return (
    <div className="w-64">
      <Combobox items={FRUITS}>
        <ComboboxTrigger placeholder="选择水果" />
        <ComboboxContent
          searchPlaceholder="搜索水果…"
          header={
            <p className="px-2 py-1 text-xs text-muted-foreground">
              支持中英文关键词过滤
            </p>
          }
          footer={
            <p className="px-2 py-1 text-xs text-muted-foreground">
              共 {FRUITS.length} 个候选项
            </p>
          }
        >
          {(item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

export const comboboxShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "弹层内搜索（图4 范式）",
      description: "触发按钮显示已选项，点击展开带搜索框的浮层。",
      code: `<Combobox items={fruits}>
  <ComboboxTrigger placeholder="选择水果" />
  <ComboboxContent searchPlaceholder="搜索水果…">
    {(item) => (
      <ComboboxItem key={item.value} value={item}>
        {item.label}
      </ComboboxItem>
    )}
  </ComboboxContent>
</Combobox>`,
      render: () => <Demo />,
    },
    {
      title: "内联自动补全",
      description: "输入框本身即可见字段，直接打字过滤，clearable 显示清除钮。",
      code: `<Combobox items={fruits}>
  <ComboboxInput placeholder="搜索水果…" clearable />
  <ComboboxContent>
    {(item) => (
      <ComboboxItem key={item.value} value={item}>
        {item.label}
      </ComboboxItem>
    )}
  </ComboboxContent>
</Combobox>`,
      render: () => <InlineDemo />,
    },
    {
      title: "搜索框形态",
      description:
        "prefix 放大镜 + showChevron={false}：字段本身就是搜索框（输入过滤 + 选中跳转），不该长得像下拉选择。独立使用时 aria-label 直接传给 ComboboxInput 即可，它落到内层 input。",
      code: `<Combobox items={fruits}>
  <ComboboxInput
    size="sm"
    prefix={<SearchIcon />}
    showChevron={false}
    placeholder="搜索水果"
    aria-label="搜索水果"
  />
  <ComboboxContent>
    {(item) => (
      <ComboboxItem key={item.value} value={item}>
        {item.label}
      </ComboboxItem>
    )}
  </ComboboxContent>
</Combobox>`,
      render: () => <SearchDemo />,
    },
    {
      title: "默认已选值",
      description: "defaultValue 传入选项对象作为非受控初值。",
      code: `<Combobox items={fruits} defaultValue={fruits[2]}>
  <ComboboxTrigger placeholder="选择水果" />
  <ComboboxContent searchPlaceholder="搜索水果…">
    {(item) => (
      <ComboboxItem key={item.value} value={item}>
        {item.label}
      </ComboboxItem>
    )}
  </ComboboxContent>
</Combobox>`,
      render: () => <Demo defaultValue={FRUITS[2]} />,
    },
    {
      title: "触发钮退化成状态图标",
      description:
        "children 整段替换掉默认的「已选 label」。表格窄格子里名字已经在别处出现过一次，触发钮再显示一遍就像两个字段——那种位置只放得下一枚图标。传函数即按有没有选中分叉。",
      code: `<Combobox items={fruits}>
  <ComboboxTrigger
    aria-label="绑定水果"
    showChevron={false}
    className="size-8 justify-center px-0"
  >
    {(value) => (value ? <Link className="size-4" /> : <Plus className="size-4" />)}
  </ComboboxTrigger>
  <ComboboxContent searchPlaceholder="搜索水果…">
    {(item) => (
      <ComboboxItem key={item.value} value={item}>
        {item.label}
      </ComboboxItem>
    )}
  </ComboboxContent>
</Combobox>`,
      render: () => <IconTriggerDemo />,
    },
    {
      title: "禁用与无效态",
      description: "disabled 整体置灰；invalid 触发器标红。",
      code: `<>
  <Combobox items={fruits} defaultValue={fruits[0]} disabled>
    <ComboboxTrigger placeholder="选择水果" />
    <ComboboxContent searchPlaceholder="搜索水果…">
      {(item) => (
        <ComboboxItem key={item.value} value={item}>
          {item.label}
        </ComboboxItem>
      )}
    </ComboboxContent>
  </Combobox>
  <Combobox items={fruits}>
    <ComboboxTrigger placeholder="选择水果" invalid />
    <ComboboxContent searchPlaceholder="搜索水果…">
      {(item) => (
        <ComboboxItem key={item.value} value={item}>
          {item.label}
        </ComboboxItem>
      )}
    </ComboboxContent>
  </Combobox>
</>`,
      render: () => (
        <div className="flex flex-col gap-3">
          <Demo disabled defaultValue={FRUITS[0]} />
          <Demo invalid />
        </div>
      ),
    },
    {
      title: "尺寸",
      description: "size 控制触发器高度（sm / md / lg）。",
      code: `<Combobox items={fruits}>
  <ComboboxTrigger size="sm" placeholder="选择水果" />
  <ComboboxContent searchPlaceholder="搜索水果…">
    {(item) => (
      <ComboboxItem key={item.value} value={item}>
        {item.label}
      </ComboboxItem>
    )}
  </ComboboxContent>
</Combobox>`,
      render: () => <Demo size="sm" />,
    },
    {
      title: "多选（ComboboxChips）",
      description: "开启 multiple，配合 ComboboxChips 与 ComboboxChip 渲染已选标签。",
      code: `const [selected, setSelected] = useState([fruits[0], fruits[2]]);

<Combobox multiple items={fruits} value={selected} onValueChange={setSelected}>
  <ComboboxChips placeholder={selected.length === 0 ? "选择多个水果…" : ""}>
    {selected.map((item) => (
      <ComboboxChip key={item.value}>{item.label}</ComboboxChip>
    ))}
  </ComboboxChips>
  <ComboboxContent>
    {(item) => (
      <ComboboxItem key={item.value} value={item}>
        {item.label}
      </ComboboxItem>
    )}
  </ComboboxContent>
</Combobox>`,
      render: () => <MultipleDemo />,
    },
    {
      title: "自由输入创建（creatable）",
      description: "输入不在候选项里的值时首位出现创建项，通过 onCreate 落库并用 createLabel 自定义文案。",
      code: `const [items, setItems] = useState(fruits);
const [value, setValue] = useState<ComboboxItemData | null>(null);

<Combobox
  items={items}
  value={value}
  onValueChange={setValue}
  creatable
  createLabel={(input) => \`新增水果 “\${input}”\`}
  onCreate={(input) => setItems((prev) => [...prev, { value: input, label: input }])}
>
  <ComboboxInput placeholder="选择或直接输入新水果…" aria-label="选择或创建水果" clearable />
  <ComboboxContent>
    {(item) => (
      <ComboboxItem key={item.value} value={item}>
        {item.label}
      </ComboboxItem>
    )}
  </ComboboxContent>
</Combobox>`,
      render: () => <CreatableDemo />,
    },
    {
      title: "常驻表头与页脚（header / footer）",
      description: "ComboboxContent 的 header 与 footer 固定在列表上下，不随选项滚动。",
      code: `<Combobox items={fruits}>
  <ComboboxTrigger placeholder="选择水果" />
  <ComboboxContent
    searchPlaceholder="搜索水果…"
    header={<p className="px-2 py-1 text-xs text-muted-foreground">支持中英文关键词过滤</p>}
    footer={<p className="px-2 py-1 text-xs text-muted-foreground">共 {fruits.length} 个候选项</p>}
  >
    {(item) => (
      <ComboboxItem key={item.value} value={item}>
        {item.label}
      </ComboboxItem>
    )}
  </ComboboxContent>
</Combobox>`,
      render: () => <HeaderFooterDemo />,
    },
  ],
  controls: [
    { prop: "placeholder", type: "text", defaultValue: "选择水果", label: "占位文案" },
    { prop: "size", type: "select", options: ["sm", "md", "lg"], defaultValue: "md" },
    { prop: "disabled", type: "boolean", defaultValue: false, label: "禁用" },
    { prop: "invalid", type: "boolean", defaultValue: false, label: "无效态" },
  ],
  states: [
    { name: "default", render: () => <Demo /> },
    { name: "已选值", render: () => <Demo defaultValue={FRUITS[2]} /> },
    { name: "禁用", render: () => <Demo disabled defaultValue={FRUITS[0]} /> },
    { name: "无效态", render: () => <Demo invalid /> },
    { name: "small", render: () => <Demo size="sm" /> },
    { name: "内联自动补全", render: () => <InlineDemo /> },
    { name: "搜索框形态", render: () => <SearchDemo /> },
  ],
  renderWithProps: (p) => (
    <Demo
      placeholder={p.placeholder as string}
      size={p.size as Size}
      disabled={p.disabled as boolean}
      invalid={p.invalid as boolean}
    />
  ),
  toCode: (p) => {
    const rootAttrs = [`items={items}`, p.disabled && "disabled"].filter(Boolean).join(" ");
    const triggerAttrs = [
      p.size !== "md" && `size="${p.size}"`,
      `placeholder="${p.placeholder}"`,
      p.invalid && "invalid",
    ]
      .filter(Boolean)
      .join(" ");
    return `<Combobox ${rootAttrs}>\n  <ComboboxTrigger ${triggerAttrs} />\n  <ComboboxContent searchPlaceholder="搜索水果…">\n    {(item) => <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>}\n  </ComboboxContent>\n</Combobox>`;
  },
};
