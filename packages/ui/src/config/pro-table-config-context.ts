import { createContext, useContext } from "react";
import type { TableDensity } from "../table/table.types";

/**
 * ConfigProvider.proTable：全局 ProTable 偏好与持久化桥接（账号级行高密度 + 按表列显隐）。
 * 组件库自身不绑定具体存储介质（localStorage / REST / Zustand），仅定义受控数据流契约。
 */
export interface ProTableConfig {
  /**
   * 全局行密度（单表未显式传 `density` prop 时生效）。
   * 配合 `onDensityChange` 使用时，任一表格切换密度即可让全站表格同步生效并统一落库。
   */
  density?: TableDensity;
  /** 全局行密度变更回调（单表未显式传 `density` / `onDensityChange` 时触发）。 */
  onDensityChange?: (next: TableDensity) => void;
  /**
   * 未显式传 `persistenceKey` 的 ProTable 所使用的默认持久化键（例如当前匹配的路由模板）。
   * 单表传 `persistenceKey="xxx"` 可覆盖此默认值；传 `persistenceKey={false}` 则豁免持久化。
   */
  defaultPersistenceKey?: string;
  /**
   * 按 `persistenceKey` 索引的全局列显隐映射表：`persistenceKey -> { colId: boolean }`（缺省键视为可见）。
   * 仅在单表未显式传 `columnVisibility` prop 时生效。
   */
  columnVisibilityMap?: Record<string, Record<string, boolean>>;
  /**
   * 按 `persistenceKey` 写回下一份完整列显隐映射（点浮层「重置」时回传 `{}`）。
   */
  onColumnVisibilityChange?: (
    persistenceKey: string,
    next: Record<string, boolean>,
  ) => void;
}

export interface ProTableConfigInternal extends ProTableConfig {
  /** 同屏隐式复用同一个 defaultPersistenceKey 的挂载计数（仅用于开发期碰撞告警）。 */
  __mountedAutoKeys?: Map<string, number>;
}

export const ProTableConfigContext = createContext<ProTableConfigInternal | null>(null);

export function useProTableConfig(): ProTableConfigInternal | null {
  return useContext(ProTableConfigContext);
}
