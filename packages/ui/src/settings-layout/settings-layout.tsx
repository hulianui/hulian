"use client";
import { Heading } from "../heading";
import { cn } from "../lib/cn";
import { List, ListItem } from "../list";
import { Tabs, TabsList, TabsPanel, TabsTab } from "../tabs";
import { Text } from "../text";
import type {
  SettingRowProps,
  SettingSectionProps,
  SettingsLayoutProps,
  SettingsPanelMaxWidth,
  SettingsPanelProps,
} from "./settings-layout.types";

const PANEL_MAX_WIDTH: Record<SettingsPanelMaxWidth, string> = {
  sm: "max-w-xl",
  md: "max-w-2xl",
  lg: "max-w-3xl",
  full: "max-w-none",
};

/**
 * 分栏设置骨架：左侧竖排分类导航 + 右侧卡片化设置内容区。
 * 适用于系统配置、工作区设置、个人偏好等分组较多的中后台设置页面；
 * 窄屏自动折叠为顶部导航 + 下方内容区。
 */
export function SettingsLayout({
  items,
  value,
  defaultValue,
  onValueChange,
  navHeader,
  navFooter,
  className,
  children,
  ...rest
}: SettingsLayoutProps) {
  const resolvedDefault = defaultValue ?? items.find((it) => !it.disabled)?.value;

  return (
    <div
      data-slot="settings-layout"
      className={cn(
        "overflow-hidden rounded-[var(--radius)] border border-border bg-surface text-foreground shadow-xs",
        className,
      )}
      {...rest}
    >
      <Tabs
        orientation="vertical"
        value={value}
        defaultValue={value === undefined ? resolvedDefault : undefined}
        onValueChange={(next) => onValueChange?.(String(next))}
        className="flex min-h-[34rem] flex-col md:flex-row"
      >
        <aside
          data-slot="settings-nav"
          className="flex w-full shrink-0 flex-col border-b border-hairline bg-bg/60 md:w-56 md:border-b-0 md:border-r"
        >
          {navHeader != null && (
            <div className="shrink-0 border-b border-hairline p-3">{navHeader}</div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <TabsList variant="pill" tone="neutral" className="w-full">
              {items.map((item) => (
                <TabsTab
                  key={item.value}
                  value={item.value}
                  disabled={item.disabled}
                  className="gap-2.5"
                >
                  {item.icon != null && (
                    <span aria-hidden className="shrink-0 [&>svg]:size-4">
                      {item.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.badge != null && <span className="shrink-0">{item.badge}</span>}
                </TabsTab>
              ))}
            </TabsList>
          </div>
          {navFooter != null && (
            <div className="shrink-0 border-t border-hairline p-3">{navFooter}</div>
          )}
        </aside>

        <div data-slot="settings-content" className="min-w-0 flex-1 bg-surface p-6 sm:p-8">
          {children}
        </div>
      </Tabs>
    </div>
  );
}

/** 单个设置分类对应的右侧内容面板。 */
export function SettingsPanel({
  value,
  title,
  description,
  extra,
  maxWidth = "lg",
  className,
  children,
  ...rest
}: SettingsPanelProps) {
  const hasHeader = title != null || description != null || extra != null;

  return (
    <TabsPanel value={value} className={cn("mt-0", className)} {...rest}>
      <div className={cn("flex flex-col gap-6", PANEL_MAX_WIDTH[maxWidth])}>
        {hasHeader && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            {(title != null || description != null) && (
              <div className="flex min-w-0 flex-col gap-1">
                {title != null && (
                  <Heading level={2} size="lg">
                    {title}
                  </Heading>
                )}
                {description != null && (
                  <Text size="sm" tone="muted">
                    {description}
                  </Text>
                )}
              </div>
            )}
            {extra != null && <div className="flex shrink-0 items-center gap-2">{extra}</div>}
          </div>
        )}
        {children}
      </div>
    </TabsPanel>
  );
}

/** 设置分组卡片：上方小标题 + 圆角描边分隔列表。既可用于 SettingsLayout，也可独立放进表单弹窗。 */
export function SettingSection({
  title,
  description,
  extra,
  size = "lg",
  className,
  children,
  ...rest
}: SettingSectionProps) {
  const hasHeader = title != null || description != null || extra != null;

  return (
    <section data-slot="setting-section" className={cn("flex flex-col gap-2", className)} {...rest}>
      {hasHeader && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            {title != null && (
              <Text size="xs" weight="medium" tone="muted">
                {title}
              </Text>
            )}
            {description != null && (
              <Text size="xs" tone="muted">
                {description}
              </Text>
            )}
          </div>
          {extra != null && <div className="shrink-0">{extra}</div>}
        </div>
      )}
      <List bordered size={size}>
        {children}
      </List>
    </section>
  );
}

/** 设置分组卡片中的单行：左标题/说明（或自定义内容），右控件/动作。 */
export function SettingRow({
  title,
  description,
  control,
  actions,
  children,
  className,
  ...rest
}: SettingRowProps) {
  const resolvedActions = actions ?? (control != null ? [control] : undefined);

  return (
    <ListItem actions={resolvedActions} className={className} {...rest}>
      {children ?? <ListItem.Meta title={title} description={description} />}
    </ListItem>
  );
}
