"use client";
import React from "react";
import type { MarkdownCodeBlockContext } from "../markdown/markdown.types";
import { Diagram, type DiagramSpec } from "./diagrams/diagram";
import { parseDrawio } from "./importers/drawio";
import { parseExcalidraw } from "./importers/excalidraw";
import { parseMermaid } from "./importers/mermaid";
import { parsePlantUml } from "./importers/plantuml";
import type { DiagramSkin, DiagramVariant } from "./types";

export interface MarkdownDiagramOptions {
  /** 默认皮肤，默认 `"editorial"`（跟随 `@hulianui/tokens` 暗色零闪烁主题）。 */
  skin?: DiagramSkin;
  /** 默认画布变体，默认 `"clean"`。 */
  variant?: DiagramVariant;
  /** 是否显示图示顶栏，默认 `true`。 */
  showHeader?: boolean;
  /** 可选额外外层类名。 */
  className?: string;
}

const DIAGRAM_LANGS = new Set([
  "mermaid",
  "plantuml",
  "puml",
  "drawio",
  "excalidraw",
  "diagram",
  "hulian-diagram",
]);

function parseMarkdownDiagramCode(lang: string | undefined, code: string): DiagramSpec | null {
  if (!lang) return null;
  const normalized = lang.trim().toLowerCase();
  if (!DIAGRAM_LANGS.has(normalized)) return null;

  try {
    if (normalized === "diagram" || normalized === "hulian-diagram") {
      const parsed = JSON.parse(code) as unknown;
      if (parsed && typeof parsed === "object" && "type" in parsed) {
        return parsed as DiagramSpec;
      }
      return null;
    }
    if (normalized === "mermaid") {
      return parseMermaid(code).spec;
    }
    if (normalized === "plantuml" || normalized === "puml") {
      return parsePlantUml(code).spec;
    }
    if (normalized === "drawio") {
      return parseDrawio(code).spec;
    }
    if (normalized === "excalidraw") {
      return parseExcalidraw(code).spec;
    }
  } catch {
    return null;
  }
  return null;
}

export interface MarkdownDiagramBlockProps extends MarkdownDiagramOptions {
  code: string;
  lang?: string;
}

/**
 * 将 Markdown 围栏代码块（`mermaid` / `plantuml` / `drawio` / `excalidraw` / `diagram` JSON）
 * 解析为瑚琏编辑风 `<Diagram />`。解析失败时返回 `null`。
 */
export function MarkdownDiagramBlock({
  code,
  lang,
  skin = "editorial",
  variant = "clean",
  showHeader = true,
  className,
}: MarkdownDiagramBlockProps): React.JSX.Element | null {
  const spec = parseMarkdownDiagramCode(lang, code);
  if (!spec) return null;
  return (
    <Diagram
      spec={{
        ...spec,
        skin: spec.skin ?? skin,
        variant: spec.variant ?? variant,
        showHeader: spec.showHeader ?? showHeader,
        className: className ?? spec.className,
      }}
    />
  );
}

/**
 * 生成可直接传给 `<Markdown renderCodeBlock={...} />` 的图示块渲染器：
 * - 自动识别 `mermaid`、`plantuml` / `puml`、`drawio`、`excalidraw`、`diagram` 围栏代码块并以编辑风重绘；
 * - 其余语言或解析失败时返回 `null`，优雅回落到默认 `<CodeBlock>`。
 */
export function createMarkdownDiagramRenderer(
  options: MarkdownDiagramOptions = {},
): (block: MarkdownCodeBlockContext) => React.ReactNode | null {
  return ({ code, lang }) => {
    const spec = parseMarkdownDiagramCode(lang, code);
    if (!spec) return null;
    return (
      <Diagram
        spec={{
          ...spec,
          skin: spec.skin ?? options.skin ?? "editorial",
          variant: spec.variant ?? options.variant ?? "clean",
          showHeader: spec.showHeader ?? options.showHeader ?? true,
          className: options.className ?? spec.className,
        }}
      />
    );
  };
}
