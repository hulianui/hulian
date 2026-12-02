# @hulianui/diagrams

瑚琏 Hulian 的全量编辑风（Editorial）图示组件库 —— **54 种视觉类型 · 9 种语义模式 · OKLCH 暗色零闪烁 · 几何校验器 · 4 种纯 TS 导入器 · 零第三方运行时依赖**。

业务项目直接安装 `@hulianui/diagrams` 即可在 React 中以数据驱动的方式渲染全部 54 种图示，彻底脱离本地 Skill 与 Python 运行时依赖。

## 安装

```bash
pnpm add @hulianui/diagrams @hulianui/tokens
```

## 快速开始

### 1. 具名强类型组件（推荐用于常规业务页）

```tsx
import { ArchitectureDiagram } from "@hulianui/diagrams";

export function SystemOverview() {
  return (
    <ArchitectureDiagram
      title="订单核心链路"
      zones={[
        { id: "edge", label: "Edge" },
        { id: "core", label: "Core Services", accent: true },
      ]}
      nodes={[
        { id: "gw", label: "API Gateway", sublabel: "https:443", tag: "EDGE", zone: "edge", icon: "gateway" },
        { id: "ord", label: "Order Engine", sublabel: "grpc:8080", tag: "SVC", zone: "core", treatment: "focal", icon: "server" },
        { id: "pg", label: "Orders DB", sublabel: "postgres:5432", tag: "DB", zone: "core", treatment: "store", icon: "database" },
      ]}
      edges={[
        { from: "gw", to: "ord", label: "CREATE", tone: "link" },
        { from: "ord", to: "pg", label: "WRITE", tone: "accent" },
      ]}
    />
  );
}
```

### 2. 统一声明式 `<Diagram spec={...} />`（适合 AI 出图 / 后端配置下发）

```tsx
import { Diagram, importDiagram } from "@hulianui/diagrams";

const { spec } = importDiagram(`
  flowchart LR
    Client[Web App] --> API[Gateway]
    API -->|JWT| Auth[Auth Service]
`);

export function DynamicDiagram() {
  return <Diagram spec={spec} skin="editorial" />;
}
```

### 3. 子路径按需导出

- `@hulianui/diagrams` — 全量组件、原语、图标、导入器与校验器
- `@hulianui/diagrams/core` — `DiagramFrame` / `DiagramNodeBox` / `DiagramConnectorEdge` / 正交路由与 Token 桥接
- `@hulianui/diagrams/icons` — 36 个 24×24 IT/云/网络线条图标
- `@hulianui/diagrams/importers` — 纯 TS `parseMermaid` / `parseDrawio` / `parseExcalidraw` / `parsePlantUml` / `importDiagram`
- `@hulianui/diagrams/verify` — `verifyDiagramSvg` 几何与无障碍断言引擎（移植自 `verify_geometry.py` & `self_check.py`）
- `@hulianui/diagrams/export` — 纯浏览器端 `exportDiagramToSvgString` / `exportDiagramToPngBlob`
- `@hulianui/diagrams/catalog` — 54 种视觉类型与 9 种语义模式元数据注册表

## 许可证

MIT © hulianui（另见 [NOTICE](https://github.com/hulianui/hulian/blob/master/packages/diagrams/NOTICE)）
