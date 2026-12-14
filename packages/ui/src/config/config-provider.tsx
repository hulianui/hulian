"use client";
import { useMemo, useRef, type ReactNode } from "react";
import { LocaleContext } from "./locale-context";
import { zhCN, type Locale } from "./locale";
import {
  ProTableConfigContext,
  type ProTableConfig,
  type ProTableConfigInternal,
} from "./pro-table-config-context";

export interface ConfigProviderProps {
  /** 全局 Locale（用导出的 zhCN/enUS 或 spread 自定义）。缺省 zhCN。 */
  locale?: Locale;
  /** 全局 ProTable 偏好与持久化桥接（账号级密度同步 + 按 persistenceKey 托管列显隐）。 */
  proTable?: ProTableConfig;
  children: ReactNode;
}

/**
 * 全局配置根。承载 i18n（locale）与跨页面组件偏好桥接（proTable）。
 * 通常裹在应用最外层（与 ThemeProvider 同层）。
 */
export function ConfigProvider({ locale = zhCN, proTable, children }: ConfigProviderProps) {
  const mountedAutoKeysRef = useRef<Map<string, number>>(new Map());
  const proTableValue = useMemo<ProTableConfigInternal | null>(
    () => (proTable ? { ...proTable, __mountedAutoKeys: mountedAutoKeysRef.current } : null),
    [proTable],
  );

  return (
    <LocaleContext.Provider value={locale}>
      <ProTableConfigContext.Provider value={proTableValue}>
        {children}
      </ProTableConfigContext.Provider>
    </LocaleContext.Provider>
  );
}
