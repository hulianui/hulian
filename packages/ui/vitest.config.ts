import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
// dogfood 自家发给消费方的 dedupe 清单，避免两处漂移。
import { hulianDedupe } from "./vitest-preset.js";

/**
 * 两个 project，按「这条断言在 jsdom 里可不可信」分流：
 *
 * - **unit**（jsdom）—— props → DOM 契约、aria、受控/非受控、纯逻辑。快，绝大多数测试留在这。
 * - **browser**（真实 chromium）—— 拖拽、指针捕获、动画、布局/定位、滚动、WebGL、图表。
 *   这些在 jsdom 下的结论一律不可信：无布局引擎（坐标恒 0 / dragover 坐标 NaN）、
 *   无渲染循环（rAF 驱动的入场动画被饿死）、无合成器（WAAPI currentTime 冻结在 0）、
 *   无 GPU 上下文（WebGL 不可用），且 vitest.setup.ts 里的桩会把要测的行为本身屏蔽掉
 *   （PointerEvent 降级成 MouseEvent、setPointerCapture 变 no-op、IntersectionObserver 永不触发）。
 *
 * 分流靠文件名：`*.browser.test.tsx` 走真实浏览器，其余走 jsdom。
 * 现存测试无需改动，按需逐个迁移即可。
 *
 * 跑法：
 *   pnpm test                       # 两个 project 都跑
 *   pnpm vitest --project unit      # 只跑 jsdom
 *   pnpm vitest --project browser   # 只跑真实浏览器
 */
const BROWSER_TESTS = "src/**/*.browser.test.{ts,tsx}";

export default defineConfig({
  plugins: [react()],
  // browser project 走的是浏览器侧解析（不是 unit 那条 SSR 解析），`motion` 这类
  // 有多份入口的包会被解析出**第二份 React** —— 症状是 useState/useRef 读到 null，
  // 栈顶落在组件里，看着像组件坏了。dedupe 是唯一的根治手段。
  resolve: { dedupe: hulianDedupe },
  // 浏览器侧依赖预构建必须在**启动时**完成。否则某条测试第一次用到某个包（例如
  // handle 模式才渲染的 lucide 图标）会触发 Vite 中途重新优化 + reload，正在跑的
  // 用例被打断，报出来的却是 "Cannot read properties of null (reading 'useContext')"
  // 这种像 React 分裂的假象。把浏览器里会用到的重包一次性列全。
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react/jsx-dev-runtime",
      "lucide-react",
      "motion",
      "motion/react",
      "@dnd-kit/core",
      "@dnd-kit/sortable",
      "@dnd-kit/utilities",
      "@tanstack/react-virtual",
      // table 的 browser 用例（#347）：漏了这两项会以「Cannot read properties of null (reading 'useState')」
      // 的面目出现，看着像组件坏了，其实是 React 实例被拆成了两份。
      "@tanstack/react-table",
      "@base-ui/react/tooltip",
      "@base-ui/react/context-menu",
      "@base-ui/react/dialog",
      "@base-ui/react/field",
      "@base-ui/react/checkbox",
      "@base-ui/react/menu",
      "@base-ui/react/select",
      "@base-ui/react/combobox",
      "@base-ui/react/tabs",
      "recharts",
      "class-variance-authority",
      // math-field 的 browser 用例第一次 import("mathlive") 时若还没预构建，Vite 会中途重优化 + reload，
      // 正在跑的用例被打断（见上面那段注释）。
      "mathlive",
      "@cortex-js/compute-engine",
    ],
  },
  test: {
    globals: true,
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "jsdom",
          setupFiles: ["./vitest.setup.ts"],
          // 默认 5s 在**并发全量**下不够：单跑最慢的用例（DateTimePicker 一次要渲染
          // 日历 42 格 + 时/分共 84 个 option）约 1.4s，turbo 同时跑 7 个包时 CPU 争用
          // 让它涨到 5.4s 就偶发翻红 —— 红的是机器负载，不是组件。
          // 放宽不会掩盖真 bug：死循环/未 resolve 的 promise 照样超时，只是反馈慢一点。
          testTimeout: 15_000,
          // 第二条是包根的对外集成入口（vite.js / vitest-preset.js 及其 .cjs 孪生）。
          // 它们不在 tsconfig 的 include 里，typecheck 看不到；此前 include 只写了
          // `src/**`，于是 vite.test.js 写了却从来没被执行过 —— 零覆盖伪装成有覆盖。
          include: ["src/**/*.test.{ts,tsx}", "*.test.js"],
          // 显式列出默认 exclude —— 自定义 exclude 会整体替换默认值，漏写会把 node_modules 扫进来
          exclude: ["**/node_modules/**", "**/dist/**", BROWSER_TESTS],
        },
      },
      {
        extends: true,
        test: {
          name: "browser",
          include: [BROWSER_TESTS],
          setupFiles: ["./vitest.setup.browser.ts"],
          // 与 unit 那条同因、但更严重：browser 用例走 Playwright 的 actionability 等待
          // （元素可见、命中测试通过、**位置连续两帧不变**才发事件），这几步全都按墙钟计时，
          // 而它们与 500+ 个 jsdom 文件挤在同一个 vitest run 里抢 CI 的 2 核。
          // 实测：整个 browser project 本地 4 秒跑完、单条用例约 1 秒，CI 上却能把某一条拖过
          // 15 秒（2026-09-07 连红两次，两次失败的用例集合还不一样 —— 是负载不是死锁）。
          // 放宽不掩盖真 bug：真挂住的用例照样超时，只是反馈慢一点。若再复发，结构性解法是
          // 把 browser project 从 unit 那一趟里拆出去单独跑，而不是继续加这个数。
          testTimeout: 45_000,
          browser: {
            enabled: true,
            provider: "playwright",
            headless: true,
            // headless chromium 默认带 --hide-scrollbars：任何滚动条都不画、offsetHeight-clientHeight
            // 恒为 0，「经典常驻滚动条到底画没画」（#347）在这里永远量不出来。去掉它，滚动条
            // 才按真实 CSS 参与布局；不影响其余用例（要藏的滚动条走的是 scrollbar-width:none）。
            instances: [{ browser: "chromium", launch: { ignoreDefaultArgs: ["--hide-scrollbars"] } }],
          },
        },
      },
    ],
  },
});
