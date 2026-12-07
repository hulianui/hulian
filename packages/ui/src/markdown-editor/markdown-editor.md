---
slug: markdown-editor
name: MarkdownEditor
category: forms
group: advanced
tags: []
exports: [MarkdownEditor]
status: enriched
---

# MarkdownEditor

> 所见即所得地编辑内容，值进出都是 Markdown · forms/advanced

## 何时用

需要所见即所得地编辑长文本（订单备注、文章详情、富文本说明）且最终存 markdown 字符串时用。值进出都是 markdown 串，可经 `name` 桥接原生表单 / [Field](../field/field.md)。纯短文本用普通输入框；只需 @ 提及用 [Mentions](../mentions/mentions.md)。

## 导入
```ts
import { MarkdownEditor } from "@hulianui/ui"
```

## Props

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| value | `string` | - | 受控 markdown 字符串 |
| defaultValue | `string` | - | 非受控初值 |
| name | `string` | - | 桥给原生表单 / Field 的隐藏 input name |
| placeholder | `string` | - | 空内容占位文案 |
| invalid | `boolean` | `false` | 校验失败态：外壳变 danger（也可由外层 Field 经 data-invalid 驱动） |
| disabled | `boolean` | `false` | 禁用 |
| minRows | `number` | `6` | 内容区最小高度（行） |
| mode | `"wysiwyg" \| "split" \| "source"` | - | 受控编辑视图模式：所见即所得 / 分栏实时预览 / 纯源码 |
| defaultMode | `"wysiwyg" \| "split" \| "source"` | `"wysiwyg"` | 非受控初始编辑模式 |
| allowModeSwitch | `boolean` | 传入 `mode` / `defaultMode` / `onModeChange` 时默认 `true` | 是否在工具栏展示模式切换按钮 |
| allowFullscreen | `boolean` | `false` | 是否在工具栏展示全屏编辑开关（按 `Esc` 退出） |
| className | `string` | - | 透传到外壳 |
| aria-label | `string` | - | 无障碍标签 |

## Events

| 事件 | 类型 | 说明 |
|------|------|------|
| onChange | `(markdown: string) => void` | 内容变化回调，参数为 markdown 字符串 |
| onModeChange | `(mode: MarkdownEditorMode) => void` | 编辑视图模式切换回调 |
| onUploadImage | `(file: File) => Promise<{ url: string }>` | 图片上传回调（与 `RichTextEditor` 签名一致）；传入后开启工具栏插图、粘贴/拖入自动上传 |

## 国际化

编辑区与格式工具栏的无障碍名称、全部格式按钮，以及链接地址提示跟随最近的
`ConfigProvider locale`。显式 `aria-label` 优先于 Locale。旧自定义 Locale 若没有
`components.markdownEditor`，仍使用原有中文兼容默认值。

## 示例
```tsx
// 受控
const [md, setMd] = useState("# 标题");
<MarkdownEditor value={md} onChange={setMd} />

// 桥接 Field（隐藏 input 承载表单值与校验）
<Field label="订单详情（必填）" error="详情不能为空" className="w-[32rem]">
  <MarkdownEditor name="detail" invalid placeholder="必填" />
</Field>
```

## 禁忌 / 坑

- 值进出是 markdown 字符串而非 TipTap 文档 JSON；不要把内部富文本结构当 value 传入。
- 放进 [Field](../field/field.md) 校验时，`invalid` 既可自传、也可由外层 Field 的 `data-invalid` 驱动，二选一即可，不必两边都设。

## 相关
[SecretField](../secret-field/secret-field.md) · [Combobox](../combobox/combobox.md) · [Listbox](../listbox/listbox.md) · [Mentions](../mentions/mentions.md) · [InputOTP](../input-otp/input-otp.md) · [Rating](../rating/rating.md)
