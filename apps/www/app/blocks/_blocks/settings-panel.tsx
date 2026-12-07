/** @jsxImportSource ../../../lib/fixture-jsx */
"use client";

// 设置页区块 —— 垂直 Tabs 分区（个人资料/通知/外观/安全）+ 右侧表单内容区。
// 复制后改：NOTIF_ITEMS 通知项配置、initialValues 表单默认值、各 Switch 项。
// toast 用法同 contact-form.tsx：tone 为 "info" | "danger" | "neutral" | "warning"。

import { useState } from "react";
import {
  Avatar,
  Button,
  Field,
  Heading,
  Input,
  Separator,
  Switch,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Text,
  toast,
} from "../../../lib/fixture-ui";
import { Bell, Lock, Palette, User } from "lucide-react";

// 侧边导航项配置 —— 复制后按需增删
const NAV_ITEMS = [
  { value: "profile", label: "个人资料", icon: User },
  { value: "notify", label: "通知设置", icon: Bell },
  { value: "appearance", label: "外观偏好", icon: Palette },
  { value: "security", label: "账号安全", icon: Lock },
] as const;

type NavValue = (typeof NAV_ITEMS)[number]["value"];

// 通知事件配置 —— 复制后按需增删
const NOTIF_ITEMS = [
  { key: "assign", title: "新任务分配通知", desc: "有任务分配给我时，站内 + 邮件同步通知" },
  { key: "comment", title: "评论与@提及", desc: "有人评论我的工作项或 @ 我时提醒" },
  { key: "status", title: "状态变更通知", desc: "我负责的工单状态变化时通知" },
  { key: "weekly", title: "每周汇总周报", desc: "每周一上午推送上周工作量汇总" },
  { key: "security", title: "账号安全告警", desc: "异地登录、密码变更等安全事件即时提醒" },
] as const;

type NotifKey = (typeof NOTIF_ITEMS)[number]["key"];

export function SettingsPanelBlock() {
  // 侧边导航受控值
  const [activeTab, setActiveTab] = useState<NavValue>("profile");

  // 个人资料表单
  const [name, setName] = useState("林晚晴");
  const [email, setEmail] = useState("lin@hulian.com");
  const [phone, setPhone] = useState("138-0000-8888");
  const [profileErrors, setProfileErrors] = useState<{ name?: string; email?: string }>({});

  // 账号安全表单
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [securityErrors, setSecurityErrors] = useState<{
    current?: string;
    next?: string;
    confirm?: string;
  }>({});

  // 通知开关
  const [notif, setNotif] = useState<Record<NotifKey, boolean>>({
    assign: true,
    comment: true,
    status: true,
    weekly: false,
    security: true,
  });

  // 外观偏好
  const [compactMode, setCompactMode] = useState(false);
  const [animEnabled, setAnimEnabled] = useState(true);

  const [saving, setSaving] = useState(false);

  const handleSaveProfile = () => {
    const errors: { name?: string; email?: string } = {};
    if (!name.trim()) errors.name = "请输入姓名";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "请输入有效的邮箱地址";
    }
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast({ title: "个人资料已保存", description: `姓名：${name.trim()}`, tone: "success" });
    }, 600);
  };

  const handleUpdatePassword = () => {
    const errors: { current?: string; next?: string; confirm?: string } = {};
    if (!currentPassword) errors.current = "请输入当前密码";
    if (newPassword.length < 8) errors.next = "新密码至少需要 8 位字符";
    if (confirmPassword !== newPassword) errors.confirm = "两次输入的新密码不一致";
    setSecurityErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    toast({ title: "密码已更新（demo）", description: "真实场景需接后端校验接口", tone: "success" });
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <Tabs orientation="vertical" value={activeTab} onValueChange={(v) => setActiveTab(v as NavValue)}>
        <div className="flex gap-6">
          {/* 左侧导航：垂直 TabsList + TabsTab，具备完整键盘导航与 ARIA 语义 */}
          <aside className="w-44 shrink-0">
            <TabsList variant="pill" className="w-full">
              {NAV_ITEMS.map((n) => (
                <TabsTab key={n.value} value={n.value} className="gap-2">
                  <n.icon className="size-4 shrink-0" aria-hidden />
                  {n.label}
                </TabsTab>
              ))}
            </TabsList>
          </aside>

          <Separator orientation="vertical" className="h-auto" />

          {/* 右侧内容 */}
          <div className="min-w-0 flex-1">
            {/* 个人资料 */}
            <TabsPanel value="profile" className="mt-0">
              <Heading level={2} size="lg" weight="semibold" className="mb-1">
                个人资料
              </Heading>
              <Text tone="muted" size="sm" className="mb-5">
                修改你的姓名、邮箱及联系方式。
              </Text>

              {/* 头像区 */}
              <div className="mb-5 flex items-center gap-4">
                <Avatar fallback="林" size="xl" />
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast({ title: "上传头像", description: "demo 占位，未接真实上传", tone: "neutral" })}
                  >
                    更换头像
                  </Button>
                  <Text tone="muted" size="xs" className="mt-1">
                    PNG / JPG，最大 2MB
                  </Text>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <Field label="姓名" required error={profileErrors.name}>
                  <Input
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (profileErrors.name) setProfileErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="你的姓名"
                  />
                </Field>
                <Field label="邮箱" required description="用于登录与接收通知" error={profileErrors.email}>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (profileErrors.email) setProfileErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@company.com"
                  />
                </Field>
                <Field label="手机号" description="选填">
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="138-0000-0000" />
                </Field>
              </div>

              <div className="mt-5 flex gap-2">
                <Button loading={saving} onClick={handleSaveProfile}>
                  保存修改
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setName("林晚晴");
                    setEmail("lin@hulian.com");
                    setPhone("138-0000-8888");
                    setProfileErrors({});
                  }}
                >
                  重置
                </Button>
              </div>
            </TabsPanel>

            {/* 通知设置 */}
            <TabsPanel value="notify" className="mt-0">
              <Heading level={2} size="lg" weight="semibold" className="mb-1">
                通知设置
              </Heading>
              <Text tone="muted" size="sm" className="mb-5">
                选择你希望接收的通知类型，随时可调整。
              </Text>

              <div className="flex flex-col divide-y divide-border">
                {NOTIF_ITEMS.map((n) => (
                  <div key={n.key} className="flex items-center justify-between py-4">
                    <div className="pr-6">
                      <div className="text-sm font-medium">{n.title}</div>
                      <Text size="sm" tone="muted" className="mt-0.5">
                        {n.desc}
                      </Text>
                    </div>
                    <Switch
                      checked={notif[n.key]}
                      onCheckedChange={(c) => setNotif((s) => ({ ...s, [n.key]: c }))}
                      aria-label={n.title}
                    />
                  </div>
                ))}
              </div>

              <Button
                className="mt-5"
                onClick={() => {
                  const on = Object.values(notif).filter(Boolean).length;
                  toast({ title: "通知设置已保存", description: `已开启 ${on}/${NOTIF_ITEMS.length} 项通知`, tone: "success" });
                }}
              >
                保存设置
              </Button>
            </TabsPanel>

            {/* 外观偏好 */}
            <TabsPanel value="appearance" className="mt-0">
              <Heading level={2} size="lg" weight="semibold" className="mb-1">
                外观偏好
              </Heading>
              <Text tone="muted" size="sm" className="mb-5">
                调整界面紧凑度与动效偏好。
              </Text>

              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">紧凑模式</div>
                    <Text size="sm" tone="muted" className="mt-0.5">
                      缩小间距与字号，显示更多内容
                    </Text>
                  </div>
                  <Switch
                    checked={compactMode}
                    onCheckedChange={setCompactMode}
                    aria-label="紧凑模式"
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">过渡动效</div>
                    <Text size="sm" tone="muted" className="mt-0.5">
                      关闭后禁用页面切换与弹窗动画
                    </Text>
                  </div>
                  <Switch
                    checked={animEnabled}
                    onCheckedChange={setAnimEnabled}
                    aria-label="过渡动效"
                  />
                </div>
              </div>

              <Button
                className="mt-5"
                onClick={() =>
                  toast({
                    title: "外观设置已保存",
                    description: `紧凑模式：${compactMode ? "开" : "关"} · 动效：${animEnabled ? "开" : "关"}`,
                    tone: "success",
                  })
                }
              >
                保存偏好
              </Button>
            </TabsPanel>

            {/* 账号安全 */}
            <TabsPanel value="security" className="mt-0">
              <Heading level={2} size="lg" weight="semibold" className="mb-1">
                账号安全
              </Heading>
              <Text tone="muted" size="sm" className="mb-5">
                定期更换密码，开启两步验证保护账号安全。
              </Text>

              <div className="flex flex-col gap-4">
                <Field label="当前密码" required error={securityErrors.current}>
                  <Input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      if (securityErrors.current) setSecurityErrors((prev) => ({ ...prev, current: undefined }));
                    }}
                    placeholder="输入当前密码"
                  />
                </Field>
                <Field label="新密码" required description="至少 8 位，含大小写字母与数字" error={securityErrors.next}>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (securityErrors.next) setSecurityErrors((prev) => ({ ...prev, next: undefined }));
                    }}
                    placeholder="输入新密码"
                  />
                </Field>
                <Field label="确认新密码" required error={securityErrors.confirm}>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (securityErrors.confirm) setSecurityErrors((prev) => ({ ...prev, confirm: undefined }));
                    }}
                    placeholder="再次输入新密码"
                  />
                </Field>
              </div>

              <Button className="mt-5" onClick={handleUpdatePassword}>
                更新密码
              </Button>
            </TabsPanel>
          </div>
        </div>
      </Tabs>
    </div>
  );
}
