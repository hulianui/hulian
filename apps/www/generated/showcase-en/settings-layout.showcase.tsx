"use client";
import { Bell, Shield, SlidersHorizontal } from "lucide-react";
import { Button } from "../../../../packages/ui/src/button/button";
import { Switch } from "../../../../packages/ui/src/switch/switch";
import { Tag } from "../../../../packages/ui/src/tag/tag";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { SettingRow, SettingSection, SettingsLayout, SettingsPanel, } from "../../../../packages/ui/src/settings-layout/settings-layout";
import type { SettingsNavItem, SettingsPanelMaxWidth } from "../../../../packages/ui/src/settings-layout/settings-layout.types";
const NAV_ITEMS: SettingsNavItem[] = [
    { value: "general", label: "General", icon: <SlidersHorizontal /> },
    {
        value: "notifications",
        label: "Notice",
        icon: <Bell />,
        badge: (<Tag size="sm" tone="brand">
        2
      </Tag>),
    },
    { value: "security", label: "Security", icon: <Shield /> },
];
function BasicDemo({ maxWidth = "lg" }: {
    maxWidth?: SettingsPanelMaxWidth;
}) {
    return (<div className="w-full max-w-4xl">
      <SettingsLayout items={NAV_ITEMS} defaultValue="general">
        <SettingsPanel value="general" title="General settings" description="Manage basic workspace preferences" extra={<Button size="sm">Save</Button>} maxWidth={maxWidth}>
          <SettingSection title="Preferences">
            <SettingRow title="Auto save" description="Automatically sync drafts while editing" control={<Switch defaultChecked/>}/>
            <SettingRow title="Compact mode" description="Tighten list spacing to show more rows" control={<Switch />}/>
          </SettingSection>
        </SettingsPanel>
        <SettingsPanel value="notifications" title="Notification settings" description="Configure alert channels" maxWidth={maxWidth}>
          <SettingSection title="Reminder">
            <SettingRow title="Email alerts" description="Sync important changes via email" control={<Switch defaultChecked/>}/>
          </SettingSection>
        </SettingsPanel>
        <SettingsPanel value="security" title="Security settings" description="Protect account and session security" maxWidth={maxWidth}>
          <SettingSection title="Sign-in protection">
            <SettingRow title="Two-factor authentication" description="Require a verification code on new devices" control={<Switch defaultChecked/>}/>
          </SettingSection>
        </SettingsPanel>
      </SettingsLayout>
    </div>);
}
export const settingsLayoutShowcase: ShowcaseSpec = {
    controls: [
        {
            prop: "maxWidth",
            type: "select",
            options: ["sm", "md", "lg", "full"],
            defaultValue: "lg",
            label: "Panel max width",
        },
    ],
    examples: [
        {
            title: "Basic split settings",
            description: "Vertical category navigation on the left with grouped setting cards on the right; collapses to top navigation on narrow screens.",
            code: `<SettingsLayout
  items={[
    { value: "general", label: "General" },
    { value: "notifications", label: "Notifications" },
    { value: "security", label: "Security" },
  ]}
>
  <SettingsPanel value="general" title="General settings" description="Manage basic workspace preferences">
    <SettingSection title="Preferences">
      <SettingRow title="Auto save" description="Automatically sync drafts while editing" control={<Switch defaultChecked />} />
    </SettingSection>
  </SettingsPanel>
</SettingsLayout>`,
            render: () => <BasicDemo />,
        },
    ],
    states: [
        {
            name: "Basic split settings",
            render: () => <BasicDemo />,
        },
    ],
    renderWithProps: (p) => (<BasicDemo maxWidth={(p.maxWidth as SettingsPanelMaxWidth) || "lg"}/>),
    toCode: (p) => `<SettingsLayout items={items}>
  <SettingsPanel value="general" maxWidth="${String(p.maxWidth || "lg")}" title="General settings">
    <SettingSection title="Preferences">
      <SettingRow title="Auto save" control={<Switch defaultChecked />} />
    </SettingSection>
  </SettingsPanel>
</SettingsLayout>`,
};
