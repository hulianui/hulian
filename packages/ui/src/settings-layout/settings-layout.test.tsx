import { describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import { SettingsLayout, SettingsPanel, SettingRow, SettingSection } from "./settings-layout";

describe("SettingsLayout", () => {
  const items = [
    { value: "general", label: "通用" },
    { value: "security", label: "安全策略" },
  ];

  it("默认选中首项并在点击左侧导航后切换右侧面板", () => {
    const onValueChange = vi.fn();
    const { getByRole, getByText, queryByText } = render(
      <SettingsLayout items={items} onValueChange={onValueChange}>
        <SettingsPanel value="general" title="通用">
          <SettingSection title="外观">
            <SettingRow title="主题" description="切换亮暗色" control={<button>浅色</button>} />
          </SettingSection>
        </SettingsPanel>
        <SettingsPanel value="security" title="安全策略">
          <SettingSection title="认证">
            <SettingRow title="密码长度" control={<span>8</span>} />
          </SettingSection>
        </SettingsPanel>
      </SettingsLayout>,
    );

    expect(getByText("主题")).toBeTruthy();
    expect(queryByText("密码长度")).toBeNull();

    fireEvent.click(getByRole("tab", { name: "安全策略" }));
    expect(onValueChange).toHaveBeenCalledWith("security");
    expect(getByText("密码长度")).toBeTruthy();
  });

  it("支持 navHeader、navFooter 与自定义 SettingRow children", () => {
    const { getByText } = render(
      <SettingsLayout
        items={items}
        navHeader={<span>筛选设置</span>}
        navFooter={<button type="button">邀请队友</button>}
      >
        <SettingsPanel value="general" title="通用" extra={<button type="button">保存</button>}>
          <SettingSection title="账户">
            <SettingRow actions={[<button key="a">退出</button>]}>
              <span>管理员</span>
            </SettingRow>
          </SettingSection>
        </SettingsPanel>
      </SettingsLayout>,
    );

    expect(getByText("筛选设置")).toBeTruthy();
    expect(getByText("邀请队友")).toBeTruthy();
    expect(getByText("保存")).toBeTruthy();
    expect(getByText("管理员")).toBeTruthy();
    expect(getByText("退出")).toBeTruthy();
  });
});
