---
slug: tabs
name: Tabs
category: navigation
group: inpage
tags: []
exports: [Tabs, TabsList, TabsTab, TabsPanel, tabsListVariants]
status: enriched
---

# Tabs

> 在多个内容面板之间切换，指示条可下划线可实心 · navigation/inpage

## 何时用

同一区域内切换若干并列内容面板（账户/密码/团队），内容互斥、平级、无层级。表达页面在站点中的位置用 [Breadcrumb](../breadcrumb/breadcrumb.md)；长文内随阅读进度高亮的目录用 [Anchor](../anchor/anchor.md)；有序步骤流程用 [Stepper](../stepper/stepper.md)。

## 导入
```ts
import { Tabs, TabsList, TabsTab, TabsPanel, tabsListVariants } from "@hulianui/ui"
```

## Props

`Tabs` 透传 Base UI `Tabs.Root`（`value`/`defaultValue`/`onValueChange`/`orientation`），默认非受控。皮肤变体在 `TabsList` 上。

### Tabs（根）
| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| value | `any` | - | 受控当前 tab |
| defaultValue | `any` | - | 非受控初始 tab |
| orientation | `"horizontal" \| "vertical"` | `"horizontal"` | 方向 |
| autoPlay | `number` | - | 自动轮播间隔（毫秒）：没人操作时按这个节奏换下一档，选中 tab 底部一条进度条走满即换。悬停 / 焦点在组件内、不在视口时暂停；系统要求减少动态效果时不启用；访客自己选过一次档就永久停下。自动换档同样回调 `onValueChange`（`reason` 为 `"none"`、`trigger` 为空）。只给展示型 tab 用 |

### TabsList
| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| variant | `"underline" \| "solid" \| "pill" \| "card"` | `"underline"` | 皮肤：下划滑块 / 实心药丸轨道 / 无凹槽浮块 / 卡片。`pill` 无外层凹槽底，选中项浮起纯白圆角块（`bg-surface shadow-sm`），适配横向轻切换与竖排窄侧栏分类导航（#434）；`card` 每个 tab 是一张带描述的卡，选中卡铺主色浅底，展示型 tab 用 |
| size | `"sm" \| "md"` | `"md"` | 尺寸档，下发给 `TabsTab`（不必逐个传）。`md` 是页面级 tab 导航；`sm` 给「跟标题 / 搜索框同行」的行内切换器。见「尺寸」 |
| tone | `"brand" \| "success" \| "warning" \| "danger" \| "neutral"` | `"brand"` | 选中态的语义色档，下发给 `TabsTab`（不必逐个传）。见「语义色档」 |
| shape | `"rounded" \| "pill"` | `"rounded"` | 圆角轮廓，下发给 `TabsTab`。`pill` 让轨道、滑块、tab 均为全圆胶囊（`rounded-full`）；`variant="pill"` 在 `rounded` 下为 `rounded-xl` 浮块（#434） |
| indicator | `"text" \| "dot"` | `"text"` | 选中指示模式，下发给 `TabsTab`。`text` 染选中文字色；`dot` 保持选中文字 `text-foreground font-semibold` 高对比，并在文字左侧渲染一颗 6px `tone` 强调圆点（#434） |
| className | `string` | - | - |

`TabsTab` 接 `value`（必填）、`disabled`、`className`；`TabsPanel` 接 `value`、`focusable`（`boolean`，默认 `false`，为 `true` 时面板容器本身可键盘聚焦并显示焦点环，适用于无内部可聚焦控件的纯文本面板）、`className`。

## Events

### Tabs（根）
| 事件 | 类型 | 说明 |
|------|------|------|
| onValueChange | `(value) => void` | 切换回调（透传 Base UI `Tabs.Root`） |

## 示例
```tsx
<Tabs defaultValue="account" className="w-80">
  <TabsList variant="underline">
    <TabsTab value="account">账户</TabsTab>
    <TabsTab value="password">密码</TabsTab>
    <TabsTab value="team" disabled>团队</TabsTab>
  </TabsList>
  <TabsPanel value="account">管理你的账户资料与偏好设置。</TabsPanel>
  <TabsPanel value="password">在这里修改登录密码。</TabsPanel>
  <TabsPanel value="team">邀请成员、分配角色。</TabsPanel>
</Tabs>
```

展示型 tab：竖排卡片 + 自动轮播（每 5 秒换一档，悬停暂停，访客选过即停）：
```tsx
const [tab, setTab] = useState("components");
<Tabs value={tab} onValueChange={setTab} orientation="vertical" autoPlay={5000}>
  <TabsList variant="card" aria-label="产品线">
    <TabsTab value="components">
      <IconTile tone={tab === "components" ? "brand" : "neutral"} variant={tab === "components" ? "solid" : "soft"}>
        <Component />
      </IconTile>
      <span>
        <Text weight="semibold">组件</Text>
        <Text size="sm" tone="muted">可访问、可换肤的基础组件</Text>
      </span>
    </TabsTab>
    …
  </TabsList>
  <TabsPanel value="components">…</TabsPanel>
</Tabs>
```

## 语义色档

`TabsList` 的 `tone` 描述**选中意味着什么**，取值是「语义 tone SSOT」（见 [Button](../button/button.md) 的 `tone`）的子集：`brand` / `success` / `warning` / `danger` / `neutral`。不收 `current` —— 那一档是「别设色、跟随容器继承」，tab 条不长在彩色容器里，没有这个场景。

| 皮肤 | 选中文字 | 滑块 |
|---|---|---|
| `solid` | 该 tone 的文字色 | 药丸底保持 `bg-surface`（白药丸 + 语义字） |
| `underline` | 该 tone 的文字色 | 下划线跟 tone |

```tsx
<TabsList variant="solid" tone="brand">…</TabsList>
```

- **默认 `brand`**：选中文字吃品牌色（solid 即「白药丸 + 品牌蓝字」），`underline` 的下划线同色。中性前景色与未选中的 muted 只差一档灰，在白药丸上尤其难认出当前页。
- **要旧观感传 `tone="neutral"`**：选中文字 `text-foreground`、下划线 `bg-primary`，与加这个 prop 之前逐字相同。
- **只染选中态**：未选中态不受 `tone` 影响，仍是 `text-muted-foreground` → hover `text-foreground`。
- **solid 的药丸底不跟 `tone`**：语义色铺满药丸会盖掉 tab 文字自身的语义。「浅语义底」（对齐 Button 的 `soft`）是留给后续的一档。
- `Segmented` 有同名同取值的 `tone`：它与 solid tab 条是同一套视觉，选中色必须一致。

## 尺寸

`md`（默认）是**页面级 tab 导航**的尺寸。但 tab 条经常不是导航，而是跟标题、搜索框同行的一个切换器 —— 那一行的既有高度是 28-32px，`md` 塞不进去：

| | 轨道（solid） | tab |
|---|---|---|
| `md`，纯文字 | 40 | 32 |
| `md`，文字 + 计数 `Tag` | 44 | 36 |
| `sm`，纯文字 | **28** | **24** |
| `sm`，文字 + `Tag size="sm"` | 32 | 28 |

```tsx
// 跟标题同行的行内切换器
<div className="flex items-center gap-2">
  <span className="text-sm font-semibold">工单看板</span>
  <Tabs defaultValue="a">
    <TabsList variant="solid" size="sm">
      <TabsTab value="a">待处理<Tag size="sm" className="ml-1.5">2</Tag></TabsTab>
      <TabsTab value="b">已完成<Tag size="sm" className="ml-1.5">7</Tag></TabsTab>
    </TabsList>
    <TabsPanel value="a">…</TabsPanel>
  </Tabs>
</div>
```

`sm` 里的计数 `Tag` **要自己给 `size="sm"`**：Tag 默认 `md` 是 24px，一颗就把 tab 顶回 32px。组件不会去改子元素显式声明的尺寸 —— 那是从外面穿透改内部件，正是本库禁止消费方做的事。

## 禁忌 / 坑

- **别在消费侧压 `TabsList` 的高度**（`<TabsList className="h-7">`）：它是 `inline-flex items-center`，强压之后 tab 只是居中溢出，solid 的药丸上下各探出轨道 4px（实测），比高一点更难看。要矮就用 `size="sm"` —— tab 的 `py` 与轨道的 `p` 必须一起收，只压一层必然探出。

- [[base-ui-tabs-indicator-slider-via-active-tab-css-vars]]：滑块靠 Base UI 写在 indicator 上的 `--active-tab-*` CSS 变量 + 纯 CSS transition 实现，不引动画库。坑点：激活态钩子是 `data-active` 而非 `data-selected`，写错样式不生效；jsdom 单测无 ResizeObserver 也能跑（指示条几何不会真渲染）。

## 相关
[Breadcrumb](../breadcrumb/breadcrumb.md) · [Pagination](../pagination/pagination.md) · [Anchor](../anchor/anchor.md) · [Affix](../affix/affix.md) · [BackTop](../back-top/back-top.md) · [Stepper](../stepper/stepper.md)
