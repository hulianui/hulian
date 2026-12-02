import { parseDrawio } from "./drawio";
import { parseExcalidraw } from "./excalidraw";
import { parseMermaid } from "./mermaid";
import { parsePlantUml } from "./plantuml";
import type { DiagramImportResult, ImportSourceFormat } from "./types";

export * from "./types";
export { parseMermaid } from "./mermaid";
export { parseDrawio } from "./drawio";
export { parseExcalidraw } from "./excalidraw";
export { parsePlantUml } from "./plantuml";

/** 自动探测源文本格式（Mermaid / draw.io / Excalidraw / PlantUML）。 */
export function detectImportFormat(source: string): ImportSourceFormat {
  const s = source.trim();
  if (s.startsWith("<mxfile") || s.includes("<mxGraphModel") || s.includes("<mxCell")) {
    return "drawio";
  }
  if (s.startsWith("{") && s.includes('"elements"')) {
    return "excalidraw";
  }
  if (/@startuml/i.test(s) || /```(?:plantuml|puml)/i.test(s)) {
    return "plantuml";
  }
  return "mermaid";
}

/** 统一导入入口：自动识别格式并返回图谱摘要 + 可直接渲染的 DiagramSpec。 */
export function importDiagram(
  source: string,
  options: { format?: ImportSourceFormat; title?: string } = {},
): DiagramImportResult {
  const format = options.format ?? detectImportFormat(source);
  switch (format) {
    case "drawio":
      return parseDrawio(source, options.title);
    case "excalidraw":
      return parseExcalidraw(source, options.title);
    case "plantuml":
      return parsePlantUml(source, options.title);
    case "mermaid":
    default:
      return parseMermaid(source, options.title);
  }
}
