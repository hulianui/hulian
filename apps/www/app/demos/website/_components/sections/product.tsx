import { copy } from "./product.content";
import { demoHref } from "../../../_components/demo-locale";
import Link from "next/link";
import {
  Safari,
  IPhone,
  Android,
  Heading,
  Text,
  Tag,
  Button,
  Stack,
  Divider,
  Sparkline,
} from "@hulianui/ui";
import {
  CheckCircle2,
  ArrowRight,
  GitBranch,
  Rocket,
  Smartphone,
  Wifi,
  RotateCcw,
  Moon,
  Activity,
  Globe,
} from "lucide-react";

const highlights = [
  copy("liveBuildLogsAndDeploymentPreviewsWithAnIsolatedEnvironmentForEveryPullRequest"),
  copy("rollBackToAnyPreviousVersionInOneClickWithAnAverageRecoveryTimeUnder30Seconds"),
  copy("metricsLogsAndTracesInOneViewSoInvestigationsStayInOneTool"),
];

// 内嵌在 Safari 外壳里的迷你「部署面板」，100% 由 hulian 原语拼成。
function DeployDashboard() {
  const deploys = [
    { branch: "main", env: copy("production"), status: copy("live"), tone: "success" as const, time: copy("text12SecondsAgo") },
    { branch: "feat/checkout", env: copy("preview"), status: copy("building"), tone: "warning" as const, time: copy("justNow") },
    { branch: "fix/cache", env: copy("preview"), status: copy("live"), tone: "success" as const, time: copy("text3MinutesAgo") },
  ];
  return (
    <div className="bg-bg p-4 sm:p-5">
      <Stack direction="row" align="center" justify="between" className="mb-4">
        <Stack direction="row" align="center" gap={2}>
          <span className="flex size-7 items-center justify-center rounded-[var(--radius)] bg-primary/10 text-primary">
            <Rocket className="size-4" aria-hidden />
          </span>
          <Text weight="semibold">hancloud-web</Text>
        </Stack>
        <Tag variant="soft" tone="success" size="sm" dot>

          {copy("running")}
        </Tag>
      </Stack>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: copy("requestsMin"), value: "24.8k" },
          { label: copy("p95Latency"), value: "42ms" },
          { label: copy("errorRate"), value: "0.01%" },
        ].map((m) => (
          <div key={m.label} className="rounded-[var(--radius)] border border-border bg-surface p-3">
            <Text size="xs" tone="muted">
              {m.label}
            </Text>
            <Text weight="semibold" className="mt-0.5 text-lg">
              {m.value}
            </Text>
          </div>
        ))}
      </div>

      <Divider className="my-4" />

      <Text size="xs" tone="muted" className="mb-2">

        {copy("recentDeployments")}
      </Text>
      <Stack direction="column" gap={2}>
        {deploys.map((d, i) => (
          <Stack key={i} direction="row" align="center" justify="between" className="text-sm">
            <Stack direction="row" align="center" gap={2} className="min-w-0">
              <GitBranch className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
              <Text truncate className="font-mono">
                {d.branch}
              </Text>
              <Tag variant="outline" tone="neutral" size="sm">
                {d.env}
              </Tag>
            </Stack>
            <Stack direction="row" align="center" gap={2} className="shrink-0">
              <Tag variant="soft" tone={d.tone} size="sm" dot pulse={d.tone === "warning"}>
                {d.status}
              </Tag>
              <Text size="xs" tone="muted">
                {d.time}
              </Text>
            </Stack>
          </Stack>
        ))}
      </Stack>
    </div>
  );
}

// 内嵌在 IPhone 外壳里的移动端「告警推送」界面，100% hulian 原语。
function MobileAlertScreen() {
  const alerts = [
    {
      level: "P0",
      title: copy("buildFailed"),
      desc: copy("featCheckout12MinutesAgo"),
      tone: "danger" as const,
      action: copy("oneTapRollbackToV231"),
    },
    {
      level: "P1",
      title: copy("memoryThresholdExceeded"),
      desc: copy("hancloudWebProdJustNow"),
      tone: "warning" as const,
    },
    {
      level: "P1",
      title: copy("tlsCertExpiring"),
      desc: copy("apiHancloud18MinutesAgo"),
      tone: "warning" as const,
    },
    {
      level: copy("recovered"),
      title: copy("fullRollbackCompleted"),
      desc: copy("v231Deployed3MinutesAgo"),
      tone: "success" as const,
    },
  ];
  const toneColor: Record<string, string> = {
    danger: "bg-danger/15 text-danger",
    warning: "bg-warning/15 text-warning",
    success: "bg-success/15 text-success",
  };
  const filters = [
    { label: copy("filterAll"), active: true },
    { label: copy("filterCritical"), active: false },
    { label: copy("filterWarning"), active: false },
    { label: copy("recovered"), active: false },
  ];
  return (
    <div className="flex h-full flex-col bg-bg">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <Text size="xs" weight="semibold" className="text-foreground">
          {copy("hancloudAlerts")}
        </Text>
        <Tag variant="soft" tone="danger" size="sm" dot pulse>
          {copy("text2Unread")}
        </Tag>
      </div>

      {/* 分级过滤条 */}
      <div className="flex items-center gap-1 border-b border-border/60 px-2.5 py-1.5">
        {filters.map((f) => (
          <span
            key={f.label}
            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
              f.active
                ? "bg-primary text-primary-foreground"
                : "bg-surface-hover text-muted-foreground"
            }`}
          >
            {f.label}
          </span>
        ))}
      </div>

      {/* 告警列表 */}
      <div className="flex-1 space-y-1.5 overflow-hidden p-2">
        {alerts.map((a) => (
          <div
            key={a.title}
            className="rounded-[var(--radius)] border border-border bg-surface p-2"
          >
            <div className="flex items-start gap-2">
              <span
                className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${toneColor[a.tone]}`}
              >
                {a.level}
              </span>
              <div className="min-w-0 flex-1">
                <Text size="xs" weight="semibold" truncate className="text-foreground">
                  {a.title}
                </Text>
                <Text size="xs" tone="muted" truncate className="text-[11px]">
                  {a.desc}
                </Text>
              </div>
            </div>
            {a.action && (
              <div className="mt-1.5 flex items-center justify-center gap-1 rounded bg-danger/10 px-2 py-1 text-[10px] font-semibold text-danger">
                <RotateCcw className="size-2.5" aria-hidden />
                <span>{a.action}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 夜间静默配置卡 */}
      <div className="mx-2 mb-1.5 flex items-center justify-between rounded-[var(--radius)] border border-border bg-surface px-2.5 py-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <Moon className="size-3 shrink-0 text-primary" aria-hidden />
          <div className="min-w-0">
            <Text size="xs" weight="medium" truncate className="text-[11px] leading-tight text-foreground">
              {copy("quietHoursTitle")}
            </Text>
            <Text size="xs" tone="muted" truncate className="text-[10px] leading-tight">
              {copy("quietHoursSub")}
            </Text>
          </div>
        </div>
        <Tag variant="soft" tone="success" size="sm">
          {copy("quietHoursOn")}
        </Tag>
      </div>

      <div className="border-t border-border px-2 py-1.5">
        <div className="flex items-center justify-center gap-1">
          <Wifi className="size-3 text-success" aria-hidden />
          <Text size="xs" tone="muted" className="text-[11px]">
            {copy("connectedAllServicesOperational")}
          </Text>
        </div>
      </div>
    </div>
  );
}

// 内嵌在 Android 外壳里的「快速操作」面板。
function AndroidDashScreen() {
  const metrics = [
    { label: copy("deploymentsToday"), value: "14", color: "text-primary" },
    { label: copy("successRate"), value: "99%", color: "text-success" },
    { label: copy("averageDuration"), value: "38s", color: "text-foreground" },
  ];
  const traffic = [16, 19, 17, 22, 24, 21, 26, 25, 29, 27, 25, 28];
  const deploys = [
    { branch: copy("mainProduction"), tone: "success" as const, status: "✓", time: copy("text12SecondsAgo") },
    { branch: copy("featPayPreview"), tone: "success" as const, status: "✓", time: copy("text3MinutesAgo") },
    { branch: copy("fixTzPreview"), tone: "warning" as const, status: copy("building"), time: copy("justNow") },
    { branch: copy("choreEdgeProduction"), tone: "success" as const, status: "✓", time: copy("text18MinutesAgo") },
  ];
  const regions = [copy("regionShanghai"), copy("regionFrankfurt"), copy("regionVirginia")];

  return (
    <div className="flex h-full flex-col bg-bg">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <Stack direction="row" align="center" gap={1.5}>
          <span className="flex size-5 items-center justify-center rounded bg-primary/10 text-primary">
            <Smartphone className="size-3" aria-hidden />
          </span>
          <Text size="xs" weight="semibold" className="text-foreground">
            {copy("console")}
          </Text>
        </Stack>
        <Tag variant="soft" tone="success" size="sm" dot>
          {copy("running")}
        </Tag>
      </div>

      {/* 核心指标 */}
      <div className="grid grid-cols-3 gap-1.5 p-2">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="flex flex-col items-center rounded-[var(--radius)] border border-border bg-surface px-1.5 py-2"
          >
            <span className={`text-sm font-bold tabular-nums ${m.color}`}>{m.value}</span>
            <Text size="xs" tone="muted" className="mt-0.5 text-center text-[10px] leading-tight">
              {m.label}
            </Text>
          </div>
        ))}
      </div>

      {/* 实时流量趋势 */}
      <div className="mx-2 mb-2 rounded-[var(--radius)] border border-border bg-surface p-2">
        <div className="mb-1 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Activity className="size-3 text-primary" aria-hidden />
            <Text size="xs" weight="medium" className="text-[11px] text-foreground">
              {copy("liveTraffic")}
            </Text>
          </div>
          <span className="text-[11px] font-semibold tabular-nums text-foreground">
            24.8k · <span className="font-normal text-muted-foreground">42ms</span>
          </span>
        </div>
        <Sparkline
          data={traffic}
          variant="area"
          tone="var(--color-primary)"
          width={200}
          height={44}
          className="w-full"
        />
      </div>

      {/* 最近部署 */}
      <div className="flex-1 space-y-1.5 overflow-hidden px-2">
        <Text size="xs" tone="muted" className="px-0.5 text-[10px] font-medium">
          {copy("recentDeployments")}
        </Text>
        {deploys.map((d) => (
          <div
            key={d.branch}
            className="flex items-center justify-between gap-1.5 rounded border border-border bg-surface px-2 py-1.5"
          >
            <div className="min-w-0">
              <Text size="xs" truncate className="font-mono text-[11px] text-foreground">
                {d.branch}
              </Text>
              <Text size="xs" tone="muted" className="text-[10px]">
                {d.time}
              </Text>
            </div>
            <Tag variant="soft" tone={d.tone} size="sm" dot pulse={d.tone === "warning"} className="shrink-0">
              {d.status}
            </Tag>
          </div>
        ))}
      </div>

      {/* 边缘节点状态 */}
      <div className="border-t border-border bg-surface/60 px-2.5 py-2">
        <div className="mb-1 flex items-center gap-1">
          <Globe className="size-3 text-muted-foreground" aria-hidden />
          <Text size="xs" tone="muted" className="text-[10px] font-medium">
            {copy("edgeNodes")}
          </Text>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {regions.map((region) => (
            <div
              key={region}
              className="flex items-center justify-center gap-1 rounded bg-surface px-1.5 py-1 text-[10px] text-foreground ring-1 ring-border/70"
            >
              <span className="size-1.5 rounded-full bg-success" aria-hidden />
              <span className="truncate">{region}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 产品演示：左文案右 Safari 设备外壳内嵌迷你部署面板。
export function Product() {
  return (
    <section className="border-b border-border bg-surface/30 px-6 py-20 sm:py-24">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2">
        <div>
          <Tag variant="soft" tone="brand" size="sm" className="mb-4">

            {copy("everythingInOneView")}
          </Tag>
          <Heading level={2} size="3xl" weight="bold" balance className="text-foreground">

            {copy("deployMonitorAndRollBackFromOneDashboard")}
          </Heading>
          <Text tone="muted" size="lg" className="mt-4">

            {copy("stopJumpingBetweenCiMonitoringAndLogPlatformsHancloudBringsTheEntireDeliveryPipelineIntoOneClear")}
          </Text>

          <Stack direction="column" gap={3} className="mt-6">
            {highlights.map((h) => (
              <Stack key={h} direction="row" align="start" gap={2}>
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <Text>{h}</Text>
              </Stack>
            ))}
          </Stack>

          <Button
            variant="outline"
            className="mt-8"
            render={<Link href={demoHref("/demos/website/contact")} />}
          >

            {copy("bookAOneOnOneDemo")}
            <ArrowRight className="ml-2 size-4" aria-hidden />
          </Button>
        </div>

        <Safari url="app.hancloud.dev" className="shadow-2xl">
          <DeployDashboard />
        </Safari>
      </div>
    </section>
  );
}

/** 多端预览：IPhone + Android 并列，展示移动端告警推送与控制台体验。 */
export function ProductMobile() {
  return (
    <section className="border-b border-border px-6 py-20 sm:py-24">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2">
        {/* 右侧：两台手机并列（IPhone + Android），开启状态栏避让灵动岛/打孔并错位排列 */}
        <div className="flex flex-wrap items-end justify-center gap-4 sm:flex-nowrap lg:order-first">
          <IPhone model="16-pro" width={262} statusBar homeIndicator className="shrink-0 shadow-2xl">
            <MobileAlertScreen />
          </IPhone>
          <div className="shrink-0 sm:mb-6">
            <Android model="pixel-9-pro" width={262} statusBar homeIndicator className="shadow-2xl">
              <AndroidDashScreen />
            </Android>
          </div>
        </div>

        <div>
          <Tag variant="soft" tone="brand" size="sm" className="mb-4">

            {copy("anywhereAnytime")}
          </Tag>
          <Heading level={2} size="3xl" weight="bold" balance className="text-foreground">

            {copy("receiveAlertsOnMobileAndTrackDeploymentStatusAnywhere")}
          </Heading>
          <Text tone="muted" size="lg" className="mt-4">

            {copy("alertsArriveDirectlyOnYourPhoneSoP0IncidentsAreImpossibleToMissNativeIosAndAndroidAppsKeepTheExp")}
          </Text>

          <Stack direction="column" gap={3} className="mt-6">
            {[
              copy("tieredP0P1NotificationsWithImmediateDeliveryForCriticalAlerts"),
              copy("rollBackFromYourPhoneInOneTapWithoutWaitingForAComputer"),
              copy("setCustomQuietHoursSoNoncriticalAlertsDoNotInterruptYourNight"),
            ].map((h) => (
              <Stack key={h} direction="row" align="start" gap={2}>
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <Text>{h}</Text>
              </Stack>
            ))}
          </Stack>

          <Button
            variant="outline"
            className="mt-8"
            render={<Link href={demoHref("/demos/website/contact")} />}
          >

            {copy("exploreMobileFeatures")}
            <ArrowRight className="ml-2 size-4" aria-hidden />
          </Button>
        </div>
      </div>
    </section>
  );
}
