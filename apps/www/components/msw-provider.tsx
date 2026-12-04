"use client";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * 判断当前真实页面路径是否落在 Service Worker 的 scope 之内。
 *
 * W3C Service Worker 规范按前缀严格匹配 scope（`pathname.startsWith(scope)`）：
 * dev 中文站 `basePath` 为 `/zh` 时，脚本位于 `/zh/mockServiceWorker.js`，浏览器允许的最大默认
 * scope 是 `/zh/`（带尾斜杠），而 Next.js 会把 `/zh/` 308 重定向到 `/zh`。于是首页 `/zh` 与根路径
 * `/` 都不在 `/zh/` 范围内，`navigator.serviceWorker.controller` 恒为 null —— MSW 2.15 在
 * 检测到「已有注册但当前页无 controller」时会无条件调用 `location.reload()`，导致首页无限刷新。
 */
export function isPathWithinMswScope(pathname: string, basePath: string): boolean {
  const scope = `${basePath}/`;
  return pathname.startsWith(scope);
}

/**
 * App Router 下的 MSW 启动器。
 * 坑：worker 只能在客户端启动，且必须 await worker.start() 完成后再渲染
 * 依赖数据的子树，否则首个请求会漏过拦截。生产环境不启 MSW，直接透传。
 */
export function MswProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(process.env.NODE_ENV === "production");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (started) {
      setReady(true);
      return;
    }
    // worker 脚本在 public/ 下，而 public/ 挂在 basePath 之下（中文站是 /zh）。
    // MSW 默认去请求根路径的 /mockServiceWorker.js —— 那个地址只有在 basePath 为空时才存在，
    // 双语布局落地之后中文 dev 站一直是 404。
    const basePath = process.env.NEXT_PUBLIC_DOCS_BASE_PATH ?? "";
    const scope = `${basePath}/`;
    // 当前页不在 scope 内（如 `/zh` 首页或 `/` 404）时跳过启动，避免 MSW 反复触发 location.reload()；
    // 客户端后续跳入 `/zh/...` 子路由时随 pathname 变化自动补启。
    if (!isPathWithinMswScope(window.location.pathname, basePath)) {
      setReady(true);
      return;
    }
    let active = true;
    import("@hulianui/mocks/browser")
      .then(({ worker }) =>
        worker.start({
          onUnhandledRequest: "bypass",
          quiet: true,
          serviceWorker: {
            url: `${basePath}/mockServiceWorker.js`,
            options: { scope },
          },
        }),
      )
      .then(() => {
        if (active) setStarted(true);
      })
      .catch((error) => {
        // 起不来就降级成「没有 mock」，而不是「没有站」。
        // 之前这里没有 catch：worker.start() 一 reject，下面那句 setReady 永远不执行，
        // 于是 `if (!ready) return null` 把**整站**变成空白页 —— 一个 mock 起不来的代价
        // 不该是整个文档站看不见，何况唯一的线索还只是控制台里一条 MSW 的报错。
        console.warn("[docs] MSW 未启动，页面将直接透传网络请求：", error);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [pathname, started]);

  if (!ready) return null;
  return <>{children}</>;
}
