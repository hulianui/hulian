import type { HTMLAttributes, ReactNode } from "react";
import { Divider } from "../divider";
import { cn } from "../lib/cn";
import { Text } from "../text";

export interface FormSectionProps extends Omit<HTMLAttributes<HTMLFieldSetElement>, "title"> {
  /** 分段小标题。 */
  title?: ReactNode;
  /** 分段说明文案。 */
  description?: ReactNode;
  /** 标题右侧扩展区（如已选数量 Tag、快捷操作按钮）。 */
  extra?: ReactNode;
  /** 是否在段首渲染顶部分隔线。@default false */
  divided?: boolean;
  children?: ReactNode;
}

/**
 * 表单分段容器：给弹窗表单 / 长设置表单提供清晰的视觉分区（可选顶部分隔线 + 标题行 + 字段间距），
 * 避免每个表单页反复手写 Divider + muted 小标题 + Stack。
 */
export function FormSection({
  title,
  description,
  extra,
  divided = false,
  className,
  children,
  ...rest
}: FormSectionProps) {
  const hasHeader = title != null || description != null || extra != null;

  return (
    <>
      {divided && <Divider />}
      <fieldset
        data-slot="form-section"
        className={cn("m-0 flex min-w-0 flex-col gap-4 border-0 p-0", className)}
        {...rest}
      >
        {hasHeader && (
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              {title != null && (
                <Text as="span" size="xs" weight="medium" tone="muted">
                  {title}
                </Text>
              )}
              {description != null && (
                <Text as="span" size="xs" tone="muted">
                  {description}
                </Text>
              )}
            </div>
            {extra != null && <div className="shrink-0">{extra}</div>}
          </div>
        )}
        {children}
      </fieldset>
    </>
  );
}
