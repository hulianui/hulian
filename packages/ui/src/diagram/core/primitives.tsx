"use client";
import React, { useId, useState } from "react";
import { usePaperContext } from "../../paper/paper-context";
import type { PaperMode } from "../../paper/paper.types";
import type {
  ConnectorTone,
  DiagramCalloutItem,
  DiagramCommonProps,
  DiagramLegendItem,
  NodeTreatment,
} from "../types";
import { SIZE_PRESETS } from "../types";
import {
  ceil4,
  computeConnectorLabelPlacement,
  pointsToRoundedOrthogonalPath,
  snap4,
  type LabelBoxPlacement,
  type Point,
  type Rect,
} from "./geometry";
import { DiagramIcon, type DiagramIconName } from "./icons";
import {
  containsWideScript,
  estimateTextWidth,
  resolveConnectorColor,
  resolveNodeTreatment,
  resolveTokens,
  truncateLabel,
  type DiagramThemeTokens,
} from "./tokens";

function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "diagram";
}

export interface DiagramFrameProps extends DiagramCommonProps {
  /** 内容区计算得到的建议宽度（不含外框，会自动 4px 对齐）。 */
  contentWidth: number;
  /** 内容区计算得到的建议高度（不含底部图例区，会自动 4px 对齐）。 */
  contentHeight: number;
  /** 默认眉标文本（如 "ARCHITECTURE · HULIAN DIAGRAMS"）。 */
  defaultEyebrow?: string;
  /** 当开启 step 动效时的总步数。 */
  motionStepCount?: number;
  /** 内部 SVG 绘图子元素（接收解析后的 tokens、marker 前缀、当前步进、高亮焦点与论文形态）。 */
  children: (ctx: {
    tokens: DiagramThemeTokens;
    idPrefix: string;
    viewBoxWidth: number;
    contentHeight: number;
    activeStep: number | null;
    highlightNodes?: readonly string[];
    highlightEdges?: readonly string[];
    dimOthers: boolean;
    paperMode: PaperMode | null;
  }) => React.ReactNode;
}

/**
 * 统一编辑风图示画框：
 * - 强制无障碍 SVG 契约（role="img", aria-labelledby, 首子节点 <title>, 紧随 <desc>, 唯一带前缀 ID）
 * - 自动绑定 @hulianui/tokens 明暗皮肤，支持 terminal 外壳 / dots 纸纹 / sketchy 手绘滤镜
 * - 置于 <Paper> 内时自动感知 print 形态，切到干净纸面并隐藏交互步进条
 * - 局部 overflow-x: auto + min-width 保持可读字阶，打印自动缩全页
 * - 底部水平图例条 + 斜体批注 + 非等宽摘要卡（1.1fr 1fr 0.9fr）
 */
export function DiagramFrame({
  slug,
  title,
  eyebrow,
  description,
  skin = "editorial",
  variant = "clean",
  motion = "none",
  activeStep: controlledStep,
  defaultActiveStep = null,
  onActiveStepChange,
  highlightNodes,
  highlightEdges,
  dimOthers = true,
  adaptPaperPrint = true,
  sizePreset = "fit",
  legend,
  callouts,
  summaryCards,
  showHeader = true,
  width,
  height,
  actions,
  className,
  style,
  contentWidth,
  contentHeight,
  defaultEyebrow = "DIAGRAM · HULIAN",
  motionStepCount = 0,
  children,
}: DiagramFrameProps): React.JSX.Element {
  const reactUid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const safePrefix = `${sanitizeSlug(slug ?? title)}-${reactUid}`;
  const titleId = `${safePrefix}-title`;
  const descId = `${safePrefix}-desc`;

  const paper = usePaperContext();
  const paperMode = paper?.mode ?? null;
  const isPaperPrint = paperMode === "print" && adaptPaperPrint;
  const effectiveSkin = isPaperPrint && skin === "editorial" ? "light" : skin;
  const effectiveMotion = isPaperPrint ? "none" : motion;
  const tokens = resolveTokens(effectiveSkin);

  const [uncontrolledStep, setUncontrolledStep] = useState<number | null>(defaultActiveStep);
  const activeStep = controlledStep !== undefined ? controlledStep : uncontrolledStep;
  const updateStep = (next: number | null) => {
    if (controlledStep === undefined) {
      setUncontrolledStep(next);
    }
    onActiveStepChange?.(next);
  };

  const presetSpec = sizePreset !== "fit" ? SIZE_PRESETS[sizePreset] : null;
  const legendExtra = legend && legend.length > 0 ? 56 : 0;
  const vbWidth = ceil4(width ?? Math.max(contentWidth, presetSpec ? presetSpec.width : 0));
  const innerHeight = ceil4(height ?? Math.max(contentHeight, presetSpec ? presetSpec.height - legendExtra : 0));
  const vbHeight = ceil4(innerHeight + legendExtra);

  const descText =
    description?.trim() || `${title} diagram showing structured components and relationships.`;
  const shortTitle = truncateLabel(title, 60);

  const hasMotionControls = effectiveMotion === "step" && motionStepCount > 1;
  const isTerminal = effectiveSkin === "terminal";
  const filterUrl = variant === "sketchy" ? `url(#${safePrefix}-sketchy)` : undefined;

  return (
    <figure
      className={className}
      data-hulian-diagram="true"
      data-diagram-skin={effectiveSkin}
      data-diagram-variant={variant}
      data-diagram-motion={effectiveMotion}
      data-diagram-print={isPaperPrint ? "true" : undefined}
      style={{
        margin: 0,
        padding: isTerminal ? 0 : "1.25rem",
        background: isTerminal ? "#0a0a0a" : tokens.paper,
        color: tokens.ink,
        fontFamily: tokens.fontSans,
        borderRadius: isTerminal ? "10px" : "8px",
        border: `1px solid ${tokens.rule}`,
        overflow: "hidden",
        ...style,
      }}
    >
      {isTerminal ? (
        <div
          aria-hidden="true"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0.55rem 0.9rem",
            background: "#1b1b1b",
            borderBottom: "1px solid #2b2b2b",
            fontFamily: tokens.fontMono,
            fontSize: "11px",
            color: "#9a9a9a",
          }}
        >
          <span style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
            <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#ff5a36" }} />
            <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#3c3c3c" }} />
            <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#3c3c3c" }} />
            <span style={{ marginLeft: 8 }}>{eyebrow ?? defaultEyebrow}</span>
          </span>
          <span>{shortTitle}</span>
        </div>
      ) : null}

      <div style={{ padding: isTerminal ? "1rem" : 0 }}>
        {showHeader && !isTerminal ? (
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: "1rem",
              marginBottom: "0.875rem",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: tokens.fontMono,
                  fontSize: "0.68rem",
                  fontWeight: 500,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: tokens.muted,
                  marginBottom: "0.25rem",
                }}
              >
                {eyebrow ?? defaultEyebrow}
              </div>
              <figcaption
                style={{
                  fontFamily: tokens.fontSerif,
                  fontSize: "1.5rem",
                  fontWeight: 400,
                  lineHeight: 1.15,
                  letterSpacing: "-0.02em",
                  color: tokens.ink,
                }}
              >
                {title}
              </figcaption>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {hasMotionControls ? (
                <div
                  role="group"
                  aria-label="Diagram step controls"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.25rem",
                    fontFamily: tokens.fontMono,
                    fontSize: "11px",
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      updateStep(activeStep === null ? 0 : activeStep <= 0 ? null : activeStep - 1)
                    }
                    style={{
                      padding: "2px 8px",
                      border: `1px solid ${tokens.ruleSolid}`,
                      borderRadius: "4px",
                      background: tokens.surface,
                      color: tokens.ink,
                      cursor: "pointer",
                    }}
                  >
                    Prev
                  </button>
                  <span style={{ color: tokens.muted, padding: "0 4px" }}>
                    {activeStep === null ? "ALL" : `${activeStep + 1}/${motionStepCount}`}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateStep(
                        activeStep === null
                          ? 0
                          : activeStep >= motionStepCount - 1
                            ? null
                            : activeStep + 1,
                      )
                    }
                    style={{
                      padding: "2px 8px",
                      border: `1px solid ${tokens.ruleSolid}`,
                      borderRadius: "4px",
                      background: tokens.surface,
                      color: tokens.ink,
                      cursor: "pointer",
                    }}
                  >
                    Next
                  </button>
                </div>
              ) : null}
              {actions}
            </div>
          </div>
        ) : null}

        <div
          style={{
            width: "100%",
            overflowX: "auto",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox={`0 0 ${vbWidth} ${vbHeight}`}
            role="img"
            aria-labelledby={`${titleId} ${descId}`}
            style={{
              width: "100%",
              minWidth: `${Math.min(vbWidth, 480)}px`,
              height: "auto",
              display: "block",
            }}
          >
            <title id={titleId}>{shortTitle}</title>
            <desc id={descId}>{descText}</desc>
            <defs>
              <marker
                id={`${safePrefix}-arrow`}
                markerWidth="8"
                markerHeight="6"
                refX="7"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill={tokens.muted} />
              </marker>
              <marker
                id={`${safePrefix}-arrow-accent`}
                markerWidth="8"
                markerHeight="6"
                refX="7"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill={tokens.accent} />
              </marker>
              <marker
                id={`${safePrefix}-arrow-link`}
                markerWidth="8"
                markerHeight="6"
                refX="7"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill={tokens.link} />
              </marker>
              <marker
                id={`${safePrefix}-arrow-danger`}
                markerWidth="8"
                markerHeight="6"
                refX="7"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill={tokens.danger} />
              </marker>
              <marker
                id={`${safePrefix}-arrow-success`}
                markerWidth="8"
                markerHeight="6"
                refX="7"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill={tokens.success} />
              </marker>
              {variant === "dots" ? (
                <pattern
                  id={`${safePrefix}-dots`}
                  width="16"
                  height="16"
                  patternUnits="userSpaceOnUse"
                  patternContentUnits="userSpaceOnUse"
                >
                  <circle cx="8" cy="8" r="1.25" fill={tokens.dotColor} />
                </pattern>
              ) : null}
              {variant === "sketchy" ? (
                <filter id={`${safePrefix}-sketchy`} x="-5%" y="-5%" width="110%" height="110%">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.03"
                    numOctaves="2"
                    result="noise"
                  />
                  <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" />
                </filter>
              ) : null}
            </defs>

            <rect width="100%" height="100%" fill={tokens.paper} />
            {variant === "dots" ? (
              <rect
                data-layer="canvas-dots"
                width="100%"
                height="100%"
                fill={`url(#${safePrefix}-dots)`}
              />
            ) : null}

            <g filter={filterUrl}>
              {children({
                tokens,
                idPrefix: safePrefix,
                viewBoxWidth: vbWidth,
                contentHeight: innerHeight,
                activeStep,
                highlightNodes,
                highlightEdges,
                dimOthers,
                paperMode,
              })}
            </g>

            {callouts && callouts.length > 0 ? (
              <g data-layer="callouts">
                {callouts.slice(0, 2).map((c, idx) => (
                  <DiagramCallout
                    key={idx}
                    callout={c}
                    defaultX={snap4(vbWidth - 220)}
                    defaultY={snap4(32 + idx * 24)}
                    tokens={tokens}
                  />
                ))}
              </g>
            ) : null}

            {legend && legend.length > 0 ? (
              <DiagramLegend
                items={legend}
                y={snap4(innerHeight + 12)}
                width={vbWidth}
                idPrefix={safePrefix}
                tokens={tokens}
              />
            ) : null}
          </svg>
        </div>

        {summaryCards && summaryCards.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                summaryCards.length === 3
                  ? "1.1fr 1fr 0.9fr"
                  : `repeat(${summaryCards.length}, minmax(0, 1fr))`,
              gap: "0.75rem",
              marginTop: "1rem",
            }}
          >
            {summaryCards.map((card, idx) => (
              <div
                key={idx}
                style={{
                  background: tokens.surface,
                  border: `1px solid ${card.accent ? tokens.accentBorder : tokens.rule}`,
                  borderRadius: "6px",
                  padding: "0.75rem 0.9rem",
                }}
              >
                <div
                  style={{
                    fontFamily: tokens.fontMono,
                    fontSize: "0.68rem",
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: card.accent ? tokens.accent : tokens.muted,
                    marginBottom: "0.25rem",
                  }}
                >
                  {card.label}
                </div>
                <div
                  style={{
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    color: tokens.ink,
                    marginBottom: "0.2rem",
                  }}
                >
                  {card.title}
                </div>
                <div style={{ fontSize: "0.8rem", color: tokens.muted, lineHeight: 1.45 }}>
                  {card.description}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </figure>
  );
}

export interface DiagramNodeBoxProps {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  sublabel?: string;
  tag?: string;
  treatment?: NodeTreatment;
  icon?: DiagramIconName;
  badge?: string;
  /** 可选右下角半透明杂志风大号序号水印（如 "01" / "02"）。 */
  watermark?: string;
  /** 节点几何形状：默认圆角矩形，Flowchart 支持 oval（胶囊起止）与 diamond（45° 菱形决策）。 */
  shape?: "rect" | "oval" | "diamond";
  tokens: DiagramThemeTokens;
  dimmed?: boolean;
  highlighted?: boolean;
  onClick?: () => void;
}

/**
 * 标准编辑风节点盒子：
 * 1) 底层不透明 paper 遮罩（防止连线透底）
 * 2) 极克制 1px 细边框（rx=6 矩形 / rx=20 胶囊 / 45° 菱形决策）
 * 3) 左上角 rx=2 矩形类型标签（0.75px 细边，绝非胶囊）
 * 4) 可选右下角 8% 透明度大号等宽序号水印（"01", "02"）
 * 5) 居中 sans 600 名称 + mono 副标签（含 CJK 时副标签自动切换 12px sans）
 */
export function DiagramNodeBox({
  x,
  y,
  width,
  height,
  label,
  sublabel,
  tag,
  treatment = "default",
  icon,
  badge,
  watermark,
  shape = "rect",
  tokens,
  dimmed = false,
  highlighted = false,
  onClick,
}: DiagramNodeBoxProps): React.JSX.Element {
  const gx = snap4(x);
  const gy = snap4(y);
  const gw = ceil4(Math.max(64, width));
  const gh = ceil4(Math.max(44, height));
  const style = resolveNodeTreatment(treatment, tokens);

  const cx = gx + gw / 2;
  const cy = gy + gh / 2;
  const hasSub = Boolean(sublabel);
  const nameY = hasSub ? cy + 2 : cy + 4;
  const subY = cy + 17;

  const tagIsWide = tag ? containsWideScript(tag) : false;
  const tagText = tag ? (tagIsWide ? tag : tag.toUpperCase()) : "";
  const tagFontSize = tagIsWide ? 10 : 7;
  const tagW = tag
    ? ceil4(
        Math.max(
          28,
          estimateTextWidth(tagText, tagFontSize, tagIsWide ? "sans" : "mono", tagIsWide ? 0 : 0.08) +
            10,
        ),
      )
    : 0;

  const subIsWide = sublabel ? containsWideScript(sublabel) : false;
  const rx = shape === "oval" ? Math.min(24, Math.floor(gh / 2)) : 6;
  const diamondPts = `${cx},${gy} ${gx + gw},${cy} ${cx},${gy + gh} ${gx},${cy}`;

  return (
    <g
      data-diagram-node="true"
      data-diagram-highlighted={highlighted ? "true" : undefined}
      opacity={dimmed ? 0.3 : 1}
      onClick={onClick}
      style={onClick ? { cursor: "pointer" } : undefined}
    >
      {/* 1. Opaque paper mask + 2. Styled node shape */}
      {shape === "diamond" ? (
        <>
          <polygon points={diamondPts} fill={tokens.paper} />
          <polygon
            points={diamondPts}
            fill={style.fill}
            stroke={highlighted ? tokens.accent : style.stroke}
            strokeWidth={highlighted ? Math.max(1.8, style.strokeWidth) : style.strokeWidth}
            strokeDasharray={style.strokeDasharray}
          />
        </>
      ) : (
        <>
          <rect x={gx} y={gy} width={gw} height={gh} rx={rx} fill={tokens.paper} />
          <rect
            x={gx}
            y={gy}
            width={gw}
            height={gh}
            rx={rx}
            fill={style.fill}
            stroke={highlighted ? tokens.accent : style.stroke}
            strokeWidth={highlighted ? Math.max(1.8, style.strokeWidth) : style.strokeWidth}
            strokeDasharray={style.strokeDasharray}
          />
        </>
      )}

      {/* Editorial watermark number in bottom-right corner */}
      {watermark && shape === "rect" ? (
        <text
          x={gx + gw - 10}
          y={gy + gh - 6}
          fill={treatment === "focal" ? tokens.accent : tokens.ink}
          fillOpacity={treatment === "focal" ? 0.11 : 0.07}
          fontSize={28}
          fontWeight={600}
          fontFamily={tokens.fontMono}
          textAnchor="end"
          aria-hidden="true"
        >
          {watermark}
        </text>
      ) : null}

      {/* 3. Rectangular type tag (rx=2, hairline 0.75px stroke) */}
      {tag && shape === "rect" ? (
        <g>
          <rect
            x={gx + 8}
            y={gy + 7}
            width={tagW}
            height={12}
            rx={2}
            fill="transparent"
            stroke={style.tagColor}
            strokeOpacity={0.38}
            strokeWidth={0.75}
          />
          <text
            x={gx + 8 + tagW / 2}
            y={gy + 15.5}
            fill={style.tagColor}
            fontSize={tagFontSize}
            fontFamily={tagIsWide ? tokens.fontSans : tokens.fontMono}
            fontWeight={500}
            letterSpacing={tagIsWide ? undefined : "0.08em"}
            textAnchor="middle"
          >
            {tagText}
          </text>
        </g>
      ) : null}

      {/* Optional top-right icon or badge */}
      {icon && shape === "rect" ? (
        <DiagramIcon name={icon} x={gx + gw - 22} y={gy + 7} size={13} color={style.tagColor} />
      ) : null}
      {badge && !icon && shape === "rect" ? (
        <text
          x={gx + gw - 8}
          y={gy + 16}
          fill={tokens.muted}
          fontSize={8}
          fontFamily={tokens.fontMono}
          textAnchor="end"
        >
          {badge}
        </text>
      ) : null}

      {/* 4. Node name */}
      <text
        x={cx}
        y={nameY}
        fill={tokens.ink}
        fontSize={12}
        fontWeight={600}
        fontFamily={tokens.fontSans}
        textAnchor="middle"
      >
        {label}
      </text>

      {/* 5. Technical sublabel */}
      {sublabel ? (
        <text
          x={cx}
          y={subY}
          fill={tokens.muted}
          fontSize={subIsWide ? 11 : 9}
          fontFamily={subIsWide ? tokens.fontSans : tokens.fontMono}
          textAnchor="middle"
        >
          {sublabel}
        </text>
      ) : null}
    </g>
  );
}

export interface DiagramZoneBoxProps {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  sublabel?: string;
  dashed?: boolean;
  accent?: boolean;
  tokens: DiagramThemeTokens;
}

/**
 * 分区 / 信任边界容器（须在连接线与节点之前绘制）：
 * 默认遵循 diagram-design 极克制发丝实线（0.8px）+ 极淡底色 + 顶部居中 eyebrow，
 * 绝不喧宾夺主抢过内部节点的视觉重心。
 */
export function DiagramZoneBox({
  x,
  y,
  width,
  height,
  label,
  sublabel,
  dashed = false,
  accent = false,
  tokens,
}: DiagramZoneBoxProps): React.JSX.Element {
  const gx = snap4(x);
  const gy = snap4(y);
  const gw = ceil4(width);
  const gh = ceil4(height);
  const isWide = containsWideScript(label);
  const rawText = isWide ? label : label.toUpperCase();
  const fontSize = isWide ? 10 : 7.5;
  const subFontSize = 7.5;
  const subW = sublabel
    ? ceil4(estimateTextWidth(sublabel, subFontSize, "mono") + 10)
    : 0;
  const maxLabelW = sublabel ? Math.max(48, gw - subW - 28) : Math.max(48, gw - 24);
  const charUnit = isWide ? fontSize : fontSize * 0.7;
  const text = truncateLabel(rawText, Math.max(6, Math.floor((maxLabelW - 12) / charUnit)));
  const lblW = ceil4(
    Math.min(
      maxLabelW,
      Math.max(40, estimateTextWidth(text, fontSize, isWide ? "sans" : "mono", isWide ? 0 : 0.14) + 14),
    ),
  );
  const labelBoxX = sublabel ? gx + 10 : snap4(gx + (gw - lblW) / 2);
  const labelTextX = sublabel ? gx + 16 : gx + gw / 2;
  return (
    <g data-diagram-zone="true">
      <rect
        x={gx}
        y={gy}
        width={gw}
        height={gh}
        rx={8}
        fill={accent ? tokens.accentTint : tokens.paper2}
        fillOpacity={accent ? 0.25 : 0.35}
        stroke={accent ? tokens.accentBorder : tokens.rule}
        strokeWidth={0.9}
        strokeDasharray={dashed ? "5,4" : undefined}
      />
      <rect
        x={labelBoxX}
        y={gy + 6}
        width={lblW}
        height={13}
        rx={2}
        fill={tokens.paper}
        fillOpacity={0.9}
      />
      <text
        x={labelTextX}
        y={gy + 15}
        fill={accent ? tokens.accent : tokens.soft}
        fontSize={fontSize}
        fontWeight={500}
        fontFamily={isWide ? tokens.fontSans : tokens.fontMono}
        letterSpacing={isWide ? undefined : "0.14em"}
        textAnchor={sublabel ? "start" : "middle"}
      >
        {text}
      </text>
      {sublabel ? (
        <text
          x={gx + gw - 12}
          y={gy + 15}
          fill={tokens.muted}
          fontSize={subFontSize}
          fontFamily={tokens.fontMono}
          textAnchor="end"
        >
          {sublabel}
        </text>
      ) : null}
    </g>
  );
}

export interface DiagramConnectorEdgeProps {
  points: Point[];
  idPrefix: string;
  label?: string;
  tone?: ConnectorTone;
  dashed?: boolean;
  radius?: number;
  obstacles?: Rect[];
  placedLabels?: readonly Rect[];
  avoidPaths?: Point[][];
  labelSide?: "above" | "below";
  labelPlacement?: LabelBoxPlacement;
  tokens: DiagramThemeTokens;
  dimmed?: boolean;
  highlighted?: boolean;
  blocked?: boolean;
}

/** 测量连接器标签的显示文案与遮罩盒尺寸，供父级纯函数预先排布使用。 */
export function measureConnectorLabel(label: string): {
  display: string;
  isWide: boolean;
  fontSize: number;
  maskW: number;
  maskH: number;
} {
  const trimmed = label.trim();
  const isWide = containsWideScript(trimmed);
  const display = isWide ? truncateLabel(trimmed, 12) : truncateLabel(trimmed, 14).toUpperCase();
  const fontSize = isWide ? 12 : 8;
  const textW = estimateTextWidth(display, fontSize, isWide ? "sans" : "mono", isWide ? 0 : 0.06);
  const maskW = ceil4(Math.min(184, Math.max(28, textW + 12)));
  const maskH = isWide ? 16 : 12;
  return { display, isWide, fontSize, maskW, maskH };
}

/**
 * 严格遵循六大铁律的正交圆角连接器：
 * - 圆角折线 r=8，无斜线
 * - 标签坐落在不透明 paper 遮罩上，与连线保持 8px 可见间隙，绝不压线且不与其他标签重叠
 * - 渲染期纯函数（绝不 mutate 传入的 placedLabels），彻底兼容 React Strict Mode 双重渲染
 */
export function DiagramConnectorEdge({
  points,
  idPrefix,
  label,
  tone = "default",
  dashed = false,
  radius = 8,
  obstacles = [],
  placedLabels,
  avoidPaths,
  labelSide = "above",
  labelPlacement,
  tokens,
  dimmed = false,
  highlighted = false,
  blocked = false,
}: DiagramConnectorEdgeProps): React.JSX.Element {
  const effectiveTone: ConnectorTone = highlighted && tone === "default" ? "accent" : tone;
  const stroke = resolveConnectorColor(effectiveTone, tokens);
  const d = pointsToRoundedOrthogonalPath(points, radius);
  const markerName =
    effectiveTone === "accent"
      ? `${idPrefix}-arrow-accent`
      : effectiveTone === "link"
        ? `${idPrefix}-arrow-link`
        : effectiveTone === "danger"
          ? `${idPrefix}-arrow-danger`
          : effectiveTone === "success"
            ? `${idPrefix}-arrow-success`
            : `${idPrefix}-arrow`;

  let labelEl: React.JSX.Element | null = null;
  if (label && label.trim()) {
    const { display, isWide, fontSize, maskW, maskH } = measureConnectorLabel(label);
    const placement =
      labelPlacement ??
      computeConnectorLabelPlacement(
        points,
        maskW,
        maskH,
        obstacles,
        8,
        labelSide,
        placedLabels ? [...placedLabels] : [],
        avoidPaths ?? [],
      );

    labelEl = (
      <g data-diagram-label="true">
        <rect
          x={placement.rect.x}
          y={placement.rect.y}
          width={placement.rect.width}
          height={placement.rect.height}
          rx={2}
          fill={tokens.paper}
        />
        <text
          x={placement.textX}
          y={placement.rect.y + (isWide ? 12 : 9)}
          fill={tone === "default" ? tokens.soft : stroke}
          fontSize={fontSize}
          fontWeight={isWide ? 500 : 400}
          fontFamily={isWide ? tokens.fontSans : tokens.fontMono}
          letterSpacing={isWide ? undefined : "0.06em"}
          textAnchor="middle"
        >
          {display}
        </text>
      </g>
    );
  }

  const endPt = points[points.length - 1];

  return (
    <g
      data-diagram-connector="true"
      data-diagram-highlighted={highlighted ? "true" : undefined}
      opacity={dimmed ? 0.22 : 1}
    >
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={highlighted || effectiveTone === "accent" ? 1.8 : 1.2}
        strokeDasharray={dashed || blocked ? "5,4" : undefined}
        markerEnd={blocked ? undefined : `url(#${markerName})`}
      />
      {blocked && endPt ? (
        <g aria-hidden="true">
          <line
            x1={endPt.x - 5}
            y1={endPt.y - 5}
            x2={endPt.x + 5}
            y2={endPt.y + 5}
            stroke={tokens.danger}
            strokeWidth={2}
          />
          <line
            x1={endPt.x + 5}
            y1={endPt.y - 5}
            x2={endPt.x - 5}
            y2={endPt.y + 5}
            stroke={tokens.danger}
            strokeWidth={2}
          />
        </g>
      ) : null}
      {labelEl}
    </g>
  );
}

/** 编辑风斜体衬线批注。 */
export function DiagramCallout({
  callout,
  defaultX,
  defaultY,
  tokens,
}: {
  callout: DiagramCalloutItem;
  defaultX: number;
  defaultY: number;
  tokens: DiagramThemeTokens;
}): React.JSX.Element {
  const x = snap4(callout.x ?? defaultX);
  const y = snap4(callout.y ?? defaultY);
  return (
    <g>
      {typeof callout.targetX === "number" && typeof callout.targetY === "number" ? (
        <path
          d={`M ${x} ${y + 4} Q ${(x + callout.targetX) / 2} ${y + 4} ${callout.targetX} ${callout.targetY}`}
          fill="none"
          stroke={tokens.accent}
          strokeWidth={1}
          strokeDasharray="3,3"
        />
      ) : null}
      <text
        x={x}
        y={y}
        fill={tokens.accent}
        fontSize={13}
        fontStyle="italic"
        fontFamily={tokens.fontSerif}
      >
        {callout.text}
      </text>
    </g>
  );
}

/** 底部水平图例条（绝不浮动在图内，完整对齐 diagram-design 样式：发丝分割线 + LEGEND 眉标 + 独立行条目与箭头）。 */
export function DiagramLegend({
  items,
  y,
  width,
  idPrefix,
  tokens,
}: {
  items: DiagramLegendItem[];
  y: number;
  width: number;
  idPrefix?: string;
  tokens: DiagramThemeTokens;
}): React.JSX.Element {
  const gy = snap4(y);
  const startX = 32;
  const usable = Math.max(240, width - startX * 2);
  const step = Math.max(96, Math.min(148, Math.floor(usable / Math.max(1, items.length))));

  return (
    <g data-diagram-legend="true">
      <line
        x1={startX}
        y1={gy}
        x2={width - startX}
        y2={gy}
        stroke={tokens.rule}
        strokeWidth={0.8}
      />
      <text
        x={startX}
        y={gy + 15}
        fill={tokens.muted}
        fontSize={7.5}
        fontFamily={tokens.fontMono}
        letterSpacing="0.18em"
      >
        LEGEND
      </text>
      {items.map((item, idx) => {
        const ix = startX + idx * step;
        const iy = gy + 34;
        const color =
          item.tone === "focal" || item.tone === "accent"
            ? tokens.accent
            : item.tone === "external" || item.tone === "link"
              ? tokens.link
              : item.tone === "danger"
                ? tokens.danger
                : item.tone === "success"
                  ? tokens.success
                  : item.tone === "warning" || item.tone === "security"
                    ? tokens.warning
                    : item.tone === "backend"
                      ? tokens.ink
                      : tokens.muted;
        const boxFill =
          item.tone === "focal" || item.tone === "accent"
            ? tokens.accentTint
            : item.tone === "store" || item.tone === "external"
              ? tokens.paper2
              : tokens.surface;
        const markerId = idPrefix
          ? item.tone === "accent" || item.tone === "focal"
            ? `${idPrefix}-arrow-accent`
            : item.tone === "link"
              ? `${idPrefix}-arrow-link`
              : `${idPrefix}-arrow`
          : undefined;
        const isWide = containsWideScript(item.label);
        return (
          <g key={idx}>
            {item.shape === "line" ? (
              <line
                x1={ix}
                y1={iy}
                x2={ix + 24}
                y2={iy}
                stroke={color}
                strokeWidth={1.3}
                strokeDasharray={item.dashed ? "4,3" : undefined}
                markerEnd={markerId ? `url(#${markerId})` : undefined}
              />
            ) : item.shape === "dot" ? (
              <circle cx={ix + 6} cy={iy} r={4} fill={color} />
            ) : (
              <rect
                x={ix}
                y={iy - 5}
                width={14}
                height={10}
                rx={2}
                fill={boxFill}
                stroke={color}
                strokeWidth={1}
                strokeDasharray={item.dashed ? "3,2" : undefined}
              />
            )}
            <text
              x={ix + (item.shape === "line" ? 32 : 20)}
              y={iy + 3}
              fill={tokens.muted}
              fontSize={isWide ? 10 : 8.5}
              fontFamily={tokens.fontSans}
            >
              {item.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}
