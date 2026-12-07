---
slug: form
name: Form
category: forms
group: framework
tags: []
exports: [Form, useForm, validateValue, FormList, FormSection]
status: enriched
---

# Form

> 组织具名字段，统一收集提交和字段级错误 · forms/framework

## 何时用

页面内布置一组字段、自己管提交与校验时用。`Form` 是结构化提交容器（按原生 name 收集 values）；`useForm` 是更强的校验/联动控制器（规则引擎 + 字段依赖 + register/submit）；`FormList` 管动态增删行；`FormSection` 给长表单/弹窗表单提供带标题、说明与可选顶部分隔线的视觉分段。需要弹窗/抽屉里提交用 [ModalForm / DrawerForm](../form-dialog/form-dialog.md)；要自带 footer + 栅格的内联表单用 [ProForm](../pro-form/pro-form.md)；纯查询条件用 [SearchForm](../search-form/search-form.md)。

## 导入
```ts
import { Form, useForm, validateValue, FormList, FormSection } from "@hulianui/ui"
```

## Props

`Form`：

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| validationMode | `"onSubmit" \| "onBlur" \| "onChange"` | `"onSubmit"` | 校验时机 |
| errors | `Record<string, string \| string[]>` | - | 外部/服务端校验错误，按 `<Field name>` 映射（展示需 Field 内有 Field.Error） |
| className | `string` | - | 容器类名 |

`FormSection`（继承原生 `<fieldset>` 属性，不含 `title`）：

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| title | `ReactNode` | - | 分段小标题 |
| description | `ReactNode` | - | 分段说明文案 |
| extra | `ReactNode` | - | 标题右侧扩展区（如状态标签、快捷操作） |
| divided | `boolean` | `false` | 是否在段首渲染顶部分隔线 |
| children | `ReactNode` | - | 分段内字段内容 |
| className | `string` | - | 容器类名 |

## Events

| 事件 | 类型 | 说明 |
|------|------|------|
| onFormSubmit | `(formValues: Record<string, unknown>) => void` | 提交时拿到结构化 values（已 preventDefault 原生提交） |

## Slots

| 插槽 | 类型 | 说明 |
|------|------|------|
| children | `ReactNode` | 字段内容 |

`useForm` 控制器用法（详见示例）：`form.register(name, { rules, dependencies })`、`form.submit(onValid, onInvalid)`、`form.resetFields()`、`form.isDirty()`（当前值是否与基线不同 —— 关闭确认、离开页面拦截、无改动时置灰提交键都靠它；比的是值不是引用，改了又改回来算不脏）、`form.markPristine()`（把此刻的值钉成新基线）。

### 异步回填的编辑表单要钉基线（#345）

脏基线默认是**首帧**的 `initialValues`。编辑弹窗的首帧多半只有空壳、详情还在路上，回填一跑完当前值就与空壳全字段不同，`isDirty()` 从此恒为 `true` —— 接了 [ModalForm 的 confirmOnClose](../form-dialog/form-dialog.md) 就会变成「什么都没改也弹确认」。

回填时把那批值一并声明为初始态即可：

```tsx
const form = useForm({ initialValues: { title: "", type: "1" } });

useEffect(() => {
  fetchDetail(id).then((d) => {
    // ✅ 这批值是初始态，不是用户的编辑
    form.setFieldsValue({ title: d.title, type: String(d.type) }, { markPristine: true });
  });
}, [id]);
```

值已经由别的途径进去时（逐字段 `setFieldValue`、控件自己填的默认值）用 `form.markPristine()` 补一刀。**别用两步写法**（先 `setFieldsValue` 再 `markPristine()`）：中间隔着一轮渲染，那期间任何一次 `isDirty()` 都会读到「已改动」。

`resetFields()` 也会把基线复位，且用的是**当前**的 `initialValues`（0.63.0 起；此前锁死在首帧那一份，换了初始值再 reset 会回到旧值）。

`register()` 返回 `{ name, value, onChange, onBlur, error, required }`。其中 `required` 按 `rules` 里有无 `required: true` 派生，透传给 [`Field`](../field/field.md) 的 `required` 即可让必填在提交前就看得见（红星 + `aria-required`），规则仍是唯一的校验来源。

### binding 的空值口径（`null` 与 `undefined` 不是一回事）

`register(name).value` **原样反映 `form.values[name]`**，只有一个例外：字段从未给过初始值（`undefined`）时给出 `""`——把 `undefined` 交给受控控件会被 React 当成非受控，第一次输入就是「非受控 → 受控」的告警。

`null` 会**穿透**（#220）。它是「显式清空 / 留空」这个业务值，与 `0`、`""` 一样是用户选出来的一档，所以三态字段能正常表达：

```tsx
// null 沿用全局 · 0 明确为零 · 正整数覆盖
const form = useForm({ initialValues: { bonus: null as number | null } });
const bonus = form.register("bonus");

<NumberField
  value={bonus.value as number | null}
  onValueChange={bonus.onChange}
  aria-label="积分"
/>
<Button variant="link" size="xs" muted onClick={() => bonus.onChange(null)}>清空（沿用全局）</Button>
```

0.37.0 及更早**不是这样**：binding 里写的是 `values[name] ?? ""`，于是同一次渲染里 `form.values.bonus` 是 `null`、`bonus.value` 却是 `""`，两处口径对不上。消费方在外面补 `?? null` 也兜不住（`??` 只对 `null` / `undefined` 生效，空串直接穿透），控件最终收到签名外的 `""`——[`NumberField`](../number-field/number-field.md) 把它渲染成 `0`，而「留空」与「显式为零」是两个相反的业务结论。

一个边界：把 binding 展开到**原生** `<input>` / `<textarea>` 上时自己写 `value={v ?? ""}`，否则 React 会打「value prop should not be null」。瑚琏的 [`Input`](../input/input.md) / [`Textarea`](../textarea/textarea.md) 已经把 `null` 当空串收住，直接给即可。

## 示例
```tsx
<Form className="w-72" onFormSubmit={(v) => console.log(v)}>
  <Field label="邮箱" name="email">
    <Input name="email" type="email" required />
  </Field>
  <Button type="submit" size="sm">提交</Button>
</Form>
```
```tsx
// useForm：规则引擎 + 字段联动
const form = useForm({ initialValues: { pwd: "", confirm: "" } });
const pwd = form.register("pwd", { rules: [{ required: true, min: 6, message: "至少 6 位" }] });
const confirm = form.register("confirm", {
  dependencies: ["pwd"],
  rules: [{ validator: (v, values) => { if (v !== values.pwd) throw new Error("两次密码不一致"); } }],
});
<form onSubmit={form.submit((values) => save(values))} noValidate>
  <Field label="密码" error={pwd.error}>
    <Input type="password" value={pwd.value as string} onChange={pwd.onChange} onBlur={pwd.onBlur} />
  </Field>
  <Field label="确认密码" error={confirm.error}>
    <Input type="password" value={confirm.value as string} onChange={confirm.onChange} onBlur={confirm.onBlur} />
  </Field>
</form>
```
```tsx
// FormSection：表单分段
<Form className="w-80" onFormSubmit={(v) => console.log(v)}>
  <FormSection title="基本信息" description="对外展示的账号信息">
    <Field label="名称" name="name">
      <Input name="name" placeholder="瑚琏团队" />
    </Field>
  </FormSection>
  <FormSection title="通知设置" divided extra={<span className="text-xs text-muted-foreground">可选</span>}>
    <Field label="接收邮箱" name="notifyEmail">
      <Input name="notifyEmail" type="email" placeholder="ops@example.com" />
    </Field>
  </FormSection>
</Form>
```

## 禁忌 / 坑

- `validator` 报错靠 `throw new Error("...")` 抛出，不是 return false；联动字段记得在 `dependencies` 里声明被依赖字段，否则不会重算。
- `errors`（外部/服务端错误）要显示出来，对应 `Field` 内必须有 `Field.Error`，且 key 与 `<Field name>` 严格对齐。
- 用 `useForm` 时给原生 `<form>` 加 `noValidate`，避免浏览器原生校验抢在规则引擎前弹气泡。

## 相关
[ModalForm / DrawerForm](../form-dialog/form-dialog.md) · [ProForm](../pro-form/pro-form.md) · [StepsForm](../steps-form/steps-form.md) · [LoginForm](../login-form/login-form.md) · [Field](../field/field.md) · [SearchForm](../search-form/search-form.md)
