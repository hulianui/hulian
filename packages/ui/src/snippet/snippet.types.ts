import type { HTMLAttributes, ReactNode } from "react";

export type SnippetSize = "sm" | "md";
export type SnippetVariant = "outline" | "plain";

export interface SnippetProps {
  /** 显示内容（字符串或节点）。 */
  children?: ReactNode;
  /** 复制到剪贴板的文本；缺省时取 children（仅当为字符串时）。 */
  text?: string;
  /** 命令提示符（outline 默认 "$"；plain 默认不显示；传 null 显式关闭，适合非命令/行内可复制字段）。 */
  symbol?: string | null;
  /** 语法着色用的语言（如 "tsx"/"bash"）。仅当 children 为字符串时生效。 */
  lang?: string;
  /** 是否语法着色（outline 默认 true；plain 且未传 lang 时默认 false，仅 children 为字符串时生效）。 */
  highlight?: boolean;
  /** 尺寸：md=默认命令块，sm=紧凑行内（适合表格单元格与 Descriptions）。@default "md" */
  size?: SnippetSize;
  /** 视觉变体：outline=带边框底色的命令块，plain=无边框无底色纯行内可复制文本。@default "outline" */
  variant?: SnippetVariant;
  /** 复制成功后触发（回传实际写入剪贴板的文本）。 */
  onCopy?: (text: string) => void;
  /** Accessible label for the copy action. */
  copyLabel?: string;
  /** Accessible label shown after copying. */
  copiedLabel?: string;
  /** 次要行：沉一档底色、文字转次要灰（「也可以这样」的补充命令、给 AI 读的链接）。@default false */
  muted?: boolean;
  className?: string;
}

export interface SnippetGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** 绝对定位的装饰层（BorderBeam 等），画在分隔线列表之外，不会被当成一行。 */
  overlay?: ReactNode;
  /** 若干个 `<Snippet>`。 */
  children?: ReactNode;
}
