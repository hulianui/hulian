"use client";
import { Bell, Shield, SlidersHorizontal } from "lucide-react";
import { Button } from "../button/button";
import { Switch } from "../switch/switch";
import { Tag } from "../tag/tag";
import type { ShowcaseSpec } from "../showcase/types";
import {
  SettingRow,
  SettingSection,
  SettingsLayout,
  SettingsPanel,
} from "./settings-layout";
import type { SettingsNavItem, SettingsPanelMaxWidth } from "./settings-layout.types";

const NAV_ITEMS: SettingsNavItem[] = [
  { value: "general", label: "通用", icon: <SlidersHorizontal /> },
  {
    value: "notifications",
    label: "通知",
    icon: <Bell />,
    badge: (
      <Tag size="sm" tone="brand">
        2
      </Tag>
    ),
  },
  { value: "security", label: "安全", icon: <Shield /> },
];

function BasicDemo({ maxWidth = "lg" }: { maxWidth?: SettingsPanelMaxWidth }) {
  return (
    <div className="w-full max-w-4xl">
      <SettingsLayout items={NAV_ITEMS} defaultValue="general">
        <SettingsPanel
          value="general"
          title="通用设置"
          description="管理工作区基础偏好"
          extra={<Button size="sm">保存</Button>}
          maxWidth={maxWidth}
        >
          <SettingSection title="偏好">
            <SettingRow
              title="自动保存"
              description="编辑时自动同步草稿"
              control={<Switch defaultChecked />}
            />
            <SettingRow
              title="紧凑模式"
              description="压缩列表行距以展示更多数据"
              control={<Switch />}
            />
          </SettingSection>
        </SettingsPanel>
        <SettingsPanel
          value="notifications"
          title="通知设置"
          description="配置消息提醒渠道"
          maxWidth={maxWidth}
        >
          <SettingSection title="提醒">
            <SettingRow
              title="邮件提醒"
              description="重要变更通过邮件同步"
              control={<Switch defaultChecked />}
            />
          </SettingSection>
        </SettingsPanel>
        <SettingsPanel
          value="security"
          title="安全设置"
          description="保护账号与会话安全"
          maxWidth={maxWidth}
        >
          <SettingSection title="登录保护">
            <SettingRow
              title="两步验证"
              description="登录新设备时要求动态验证码"
              control={<Switch defaultChecked />}
            />
          </SettingSection>
        </SettingsPanel>
      </SettingsLayout>
    </div>
  );
}

export const settingsLayoutShowcase: ShowcaseSpec = {
  controls: [
    {
      prop: "maxWidth",
      type: "select",
      options: ["sm", "md", "lg", "full"],
      defaultValue: "lg",
      label: "面板最大宽度",
    },
  ],
  examples: [
    {
      title: "基础分栏设置",
      description: "左侧竖排分类导航 + 右侧卡片化分组列表，窄屏自动折叠为顶部导航。",
      code: `<SettingsLayout
  items={[
    { value: "general", label: "通用" },
    { value: "notifications", label: "通知" },
    { value: "security", label: "安全" },
  ]}
>
  <SettingsPanel value="general" title="通用设置" description="管理工作区基础偏好">
    <SettingSection title="偏好">
      <SettingRow title="自动保存" description="编辑时自动同步草稿" control={<Switch defaultChecked />} />
    </SettingSection>
  </SettingsPanel>
</SettingsLayout>`,
      render: () => <BasicDemo />,
    },
  ],
  states: [
    {
      name: "基础分栏设置",
      render: () => <BasicDemo />,
    },
  ],
  renderWithProps: (p) => (
    <BasicDemo maxWidth={(p.maxWidth as SettingsPanelMaxWidth) || "lg"} />
  ),
  toCode: (p) => `<SettingsLayout items={items}>
  <SettingsPanel value="general" maxWidth="${String(p.maxWidth || "lg")}" title="通用设置">
    <SettingSection title="偏好">
      <SettingRow title="自动保存" control={<Switch defaultChecked />} />
    </SettingSection>
  </SettingsPanel>
</SettingsLayout>`,
};
