// 组件
export * from "./button";
export * from "./switch";
export * from "./dialog";
export * from "./badge";
export * from "./dot";
export * from "./status-dot";
export * from "./tag";
export * from "./annotation";
export * from "./beian-footer";
export * from "./book-3d";
export * from "./steps";
export * from "./card";
export * from "./skeleton";
export * from "./avatar";
export * from "./icon-tile";
export * from "./input";
export * from "./textarea";
export * from "./cell-editor";
export * from "./label";
export * from "./field";
export * from "./secret-field";
export * from "./password-generator";
export * from "./checkbox";
export * from "./radio";
export * from "./slider";
export * from "./alert";
export * from "./callout";
export * from "./tabs";
export * from "./tooltip";
export * from "./popover";
export * from "./select";
export * from "./combobox";
export * from "./remote-select";
export * from "./accordion";
export * from "./collapsible";
export * from "./segmented";
export * from "./breadcrumb";
export * from "./anchor";
export * from "./page-header";
export * from "./descriptions";
export * from "./pagination";
export * from "./table";
export * from "./pro-table";
export * from "./row-actions";
export * from "./editable-table";
export * from "./pricing-table";
export * from "./json-viewer";
export * from "./kanban";
export * from "./flow";
export * from "./sequence-diagram";
export * from "./paper";
export * from "./design-canvas";
export * from "./layer-tree";
export * from "./stage-draw";
export * from "./slide-deck";
export * from "./presenter-view";
export * from "./component-picker";
export * from "./watermark";
export * from "./carousel";
export * from "./resizable";
export * from "./affix";
export * from "./timeline";
export * from "./stat";
export * from "./chart";
export * from "./rating";
export * from "./stepper";
// 日期族：全部自研零依赖，都在根 barrel 里。
// 0.15.0 之前这一族是 MUI X 的桥接件，因为拖着 @mui/* + @emotion 这几个 optional peer
// 而被迫挂在 ./date-pickers 子路径上；自研之后那条子路径与那四个包一起没了。
export * from "./calendar";
export * from "./date-range-picker";
export * from "./date-picker";
export * from "./date-time-picker";
export * from "./time-picker";
export * from "./time-field";
export * from "./number-ticker";
export * from "./marquee";
export * from "./dot-pattern";
export * from "./grid-pattern";
export * from "./retro-grid";
export * from "./ripple";
export * from "./striped-pattern";
export * from "./spotlight";
export * from "./accent-scope";
export * from "./fade-mask";
export * from "./element-selection-overlay";
export * from "./drawer";
export * from "./menu";
export * from "./context-menu";
export * from "./hover-card";
export * from "./toast";
export * from "./modal";
export * from "./notification";
export * from "./service-message";
export * from "./spin";
export * from "./divider";
export * from "./back-top";
export * from "./statistic";
export * from "./progress";
export * from "./separator";
export * from "./toggle";
export * from "./meter";
export * from "./number-field";
export * from "./checkbox-group";
export * from "./toolbar";
export * from "./alert-dialog";
export * from "./scroll-area";
export * from "./form";
export * from "./form-dialog";
export * from "./pro-form";
export * from "./inspector-panel";
export * from "./login-form";
export * from "./auth-panel";
export * from "./click-captcha";
export * from "./steps-form";
// effects: MagicUI 文字动画批
export * from "./aurora-text";
export * from "./animated-shiny-text";
export * from "./animated-gradient-text";
export * from "./word-rotate";
export * from "./typing-animation";
export * from "./sparkles-text";
export * from "./line-shadow-text";
// reactbits 文字动画批
export * from "./split-text";
export * from "./blur-text";
export * from "./decrypted-text";
export * from "./glitch-text";
export * from "./circular-text";
export * from "./scroll-reveal";
export * from "./true-focus";
// 悬停交互与「进行中」两档字效（既有 20+ 件全是一次性进场，缺这两档）
export * from "./flip-text";
export * from "./text-reveal";
// 通用逐级揭示原语（块级·非文字）：Reveal / Stagger / StaggerItem
export * from "./reveal";
// effects: MagicUI 特效按钮批
export * from "./shimmer-button";
export * from "./rainbow-button";
export * from "./pulsating-button";
export * from "./ripple-button";
export * from "./interactive-hover-button";
// effects: MagicUI 特效核心批
export * from "./border-beam";
export * from "./shine-border";
export * from "./meteors";
export * from "./magic-card";
export * from "./glare-hover";
// effects: 设计感背景批（复刻 react-bits/Aceternity·canvas 零依赖 + WebGL/ogl 懒加载·全吃 chart token）
export * from "./aurora";
export * from "./particles";
export * from "./flickering-grid";
export * from "./wavy-background";
export * from "./card-spotlight";
export * from "./silk";
export * from "./iridescence";
export * from "./threads";
export * from "./orb";
export * from "./liquid-chrome";
// mockups: MagicUI 设备外壳批
export * from "./safari";
export * from "./window-frame";
export * from "./chrome";
export * from "./iphone";
export * from "./android";
export * from "./tablet";
export * from "./watch";
// B 档纯皮肤基础件批
export * from "./spinner";
export * from "./chip";
export * from "./filter-chip";
export * from "./coupon";
export * from "./link";
export * from "./kbd";
export * from "./code";
export * from "./code-block";
export * from "./snippet";
// HeroUI 缺口零依赖合集（皮肤/布局/轻交互）
export * from "./spacer";
export * from "./user";
export * from "./comment";
export * from "./image";
export * from "./navbar";
export * from "./nav-menu";
export * from "./sidebar";
export * from "./tree";
export * from "./tree-select";
export * from "./cascader";
export * from "./region-cascader";
export * from "./country-select";
export * from "./input-otp";
export * from "./listbox";
export * from "./markdown-editor";
export * from "./novel-editor";
export * from "./novel-reader";
export * from "./rich-text-editor";
export * from "./code-editor";
export * from "./issue-reporter";
export * from "./markdown";
export * from "./mentions";
export * from "./command";
export * from "./colorpicker";
export * from "./color-field";
export * from "./color-swatch-picker";
export * from "./icon-picker";
// MagicUI 缺口收尾批（零依赖：纯 CSS/SVG/motion）
export * from "./avatar-circles";
export * from "./orbiting-circles";
export * from "./animated-list";
export * from "./progressive-blur";
export * from "./dock";
export * from "./lens";
export * from "./terminal";
export * from "./bento-grid";
export * from "./animated-theme-toggler";
export * from "./animated-beam";
export * from "./hero-video-dialog";
export * from "./video";
export * from "./audio";
export * from "./tour";
export * from "./world-map";
// 布局/结构批（零依赖·RSC 友好）
export * from "./stack";
export * from "./container";
export * from "./grid";
export * from "./aspect-ratio";
export * from "./fit-screen";
export * from "./preview-sandbox";
export * from "./empty";
// 中后台数据列表（零依赖自研·复合 List/ListItem/ListItem.Meta·复用 Empty/Pagination/Avatar/User）
export * from "./list";
// 结果页（零依赖·RSC 友好·状态反馈/错误页）
export * from "./result";
// 表单录入补充（零依赖自研·吸取 Ant Upload 概念）
export * from "./upload";
// 图片裁剪（react-easy-crop·固定比例框 + 触屏双指缩放·证件照场景）
export * from "./image-cropper";
// 穿梭框（零依赖自研·复用 Listbox 双面板 + Empty 空态）
export * from "./transfer";
// 排版族（纯皮肤·零依赖·RSC 友好·全吃语义 token）
export * from "./heading";
export * from "./section-header";
export * from "./text";
export * from "./prose";
export * from "./layout";
export * from "./admin-layout";
export * from "./settings-layout";
export * from "./route-tabs";
export * from "./popconfirm";
export * from "./menubar";
export * from "./navigation-menu";
// AI 智能体（对话 / 推理与工具 / 辅助·复用 Avatar/Textarea/Collapsible/Dot/Prose）
export * from "./typing-dots";
export * from "./chat-message";
export * from "./conversation";
export * from "./prompt-input";
export * from "./thinking-block";
export * from "./tool-call";
export * from "./agent-plan";
export * from "./dossier";
export * from "./artifact";
export * from "./confirm-card";
export * from "./event-stream";
export * from "./intercept-card";
export * from "./scope-matrix";
export * from "./thread-list";
export * from "./conversation-list";
export * from "./task-runner";
export * from "./prompt-suggestions";
export * from "./message-actions";
export * from "./citation";
export * from "./streaming-text";

// 语音交互（Live 项目驱动 · GPT-Live 风格语音录制控件）
export * from "./voice-record";

// 主题
export { ThemeProvider } from "./theme/theme-provider";
export { useTheme, useThemeOptional, THEME_STORAGE_KEY } from "./theme/use-theme";
export type { Theme, ThemeSetting, ThemeContextValue } from "./theme/use-theme";

// 权限（基础设施·不进组件画廊·同 ThemeProvider 先例）
export { AccessProvider } from "./access/access-provider";
export type { AccessProviderProps } from "./access/access-provider";
export { Access } from "./access/access";
export type { AccessProps } from "./access/access";
export { useAccess } from "./access/use-access";
export type { AccessContextValue } from "./access/use-access";

// 全局配置 / i18n（基础设施·不进组件画廊）
export { ConfigProvider } from "./config/config-provider";
export type { ConfigProviderProps } from "./config/config-provider";
export type { ProTableConfig } from "./config/pro-table-config-context";
export { useLocale, zhCN, enUS } from "./config/locale";
export type { Locale } from "./config/locale";

// 动效基元（时长/曲线 token + 预设）
export {
  motionDuration,
  motionDurationCss,
  motionEase,
  motionEaseCss,
  pressable,
  pressableClass,
  fadeScale,
  shimmer,
} from "./motion";

export * from "./search-form";
export * from "./sortable";

// 移动端 / H5（触屏交互 + 安全区）
export * from "./safe-area";
export * from "./fab";
export * from "./tab-bar";
export * from "./action-sheet";
export * from "./swipe-action";
export * from "./pull-to-refresh";
export * from "./picker";

// 数据展示补充（虚拟滚动 / 无限加载 / 二维码）
export * from "./virtual-list";
export * from "./infinite-scroll";
export * from "./qrcode";

// 响应式容器（容器查询上下文 + web/平板/手机 预设）
export * from "./viewport";

// 工程/单据/排期 批（demo dogfood 驱动）
export * from "./masonry";
export * from "./document-sheet";
export * from "./gantt";
export * from "./scheduler";
export * from "./org-classroom";
export * from "./image-viewer";

// 实时直播批（demo 瀚播 dogfood 驱动·零依赖）
export * from "./danmaku";
export * from "./live-chat";
export * from "./gift-feed";
export * from "./floating-reactions";
export * from "./live-player";
export * from "./live-product-card";

// devtools / 执行态 批（运行输出可视化·承 TaskRunner 品类）
export * from "./log-viewer";
export * from "./code-diff";
// 代码审查质检批（瀚审 HanReview demo dogfood）
export * from "./diff-stat";
export * from "./score-ring";
export * from "./score-scale";
export * from "./heatmap";
export * from "./code-review-thread";
// 智能体任务调度可视化批（瀚舵 HanHelm demo dogfood）
export * from "./sankey";
export * from "./sparkline";
export * from "./funnel";
// 矩形树图（#276）：占比一眼可见的那种分布图，与 chart 族同源（recharts 引擎 + chart token）
export * from "./treemap";
export * from "./queue-lane";
export * from "./file-tree";

// shadcnblocks 缺口补齐批（按钮组/第三方登录/公告条/相对时间/卡片选择/银行卡/表情/链接预览）
export * from "./button-group";
export * from "./social-button";
export * from "./banner";
export * from "./relative-time";
export * from "./choicebox";
export * from "./credit-card";
export * from "./emoji-picker";
export * from "./glimpse";

// 部署 / CI-CD 批（瀚舰 HanShip demo dogfood）
export * from "./git-commit";
export * from "./deploy-status";

// 开源项目元信息 / 荣誉牌 / 活动统计
export * from "./shield-badge";
export * from "./award-badge";
export * from "./contribution-graph";
export * from "./legend";
export * from "./app-launcher";
export * from "./region-select";
export * from "./tilt";
export * from "./brand";

// —— react-bits 移植批（自动接线）——
export * from "./ascii-text";
export * from "./curved-loop";
export * from "./falling-text";
export * from "./fuzzy-text";
export * from "./scrambled-text";
export * from "./scroll-float";
export * from "./scroll-velocity";
export * from "./shuffle";
export * from "./text-cursor";
export * from "./text-pressure";
export * from "./variable-proximity";
export * from "./antigravity";
export * from "./blob-cursor";
export * from "./click-spark";
export * from "./crosshair";
export * from "./electric-border";
export * from "./ghost-cursor";
export * from "./gradual-blur";
export * from "./image-trail";
export * from "./laser-flow";
export * from "./magic-rings";
export * from "./magnet";
export * from "./magnet-lines";
export * from "./meta-balls";
export * from "./metallic-paint";
export * from "./orbit-images";
export * from "./pixel-trail";
export * from "./pixel-transition";
export * from "./ribbons";
export * from "./shape-blur";
export * from "./splash-cursor";
export * from "./star-border";
export * from "./sticker-peel";
export * from "./target-cursor";
export * from "./cubes";
export * from "./logo-loop";
export * from "./bubble-menu";
export * from "./card-nav";
export * from "./flowing-menu";
export * from "./gooey-nav";
export * from "./pill-nav";
export * from "./staggered-menu";
export * from "./bounce-cards";
export * from "./card-swap";
export * from "./chroma-grid";
export * from "./circular-gallery";
export * from "./dome-gallery";
export * from "./flying-posters";
export * from "./infinite-menu";
export * from "./magic-bento";
export * from "./scroll-stack";
export * from "./profile-card";
export * from "./tilted-card";
export * from "./pixel-card";
export * from "./decay-card";
export * from "./reflective-card";
export * from "./folder";
export * from "./border-glow";
export * from "./glass-icons";
export * from "./glass-surface";
export * from "./lanyard";
export * from "./model-viewer";
export * from "./fluid-glass";
export * from "./elastic-slider";
export * from "./balatro";
export * from "./ballpit";
export * from "./beams";
export * from "./color-bends";
export * from "./dark-veil";
export * from "./dither";
export * from "./dot-field";
export * from "./evil-eye";
export * from "./faulty-terminal";
export * from "./ferrofluid";
export * from "./floating-lines";
export * from "./galaxy";
export * from "./gradient-blinds";
export * from "./grainient";
export * from "./grid-distortion";
export * from "./grid-motion";
export * from "./grid-scan";
export * from "./hyperspeed";
export * from "./letter-glitch";
export * from "./lightfall";
export * from "./lightning";
export * from "./light-pillar";
export * from "./light-rays";
export * from "./line-waves";
export * from "./liquid-ether";
export * from "./pixel-blast";
export * from "./pixel-snow";
export * from "./plasma";
export * from "./plasma-wave";
export * from "./prism";
export * from "./prismatic-burst";
export * from "./radar";
export * from "./ripple-grid";
export * from "./shape-grid";
export * from "./side-rays";
export * from "./soft-aurora";

// 工具 + showcase 约定
export { cn } from "./lib/cn";
// 减弱动效偏好（库内动效件已各自响应，这里导出给消费方的**自绘动效**用，见 sidebar.md）
export { usePrefersReducedMotion } from "./lib/use-prefers-reduced-motion";
// 日期 SSoT（消费者需 dayjs 做日期数学时从这里取，避免各自装一份/版本漂移）
export { dayjs, DATE_FORMAT, TIME_FORMAT, DATE_TIME_FORMAT } from "./lib/date";
export type { Dayjs } from "./lib/date";
export type { ShowcaseSpec, Control, StateSpec, ExampleSpec, ControlType } from "./showcase/types";
