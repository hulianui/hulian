"use client";
import { useEffect, useState, type PointerEvent, type ReactNode } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { Button } from "../button";
import { Segmented } from "../segmented";
import { Slider } from "../slider";
import { Paper, usePaperMode } from "./paper";
import { PaperFigure } from "./paper-figure";
import { FigureStep, ProcessFigure } from "./process-figure";
import { FigRef } from "./fig-ref";
import { EqRef } from "./eq-ref";
import { FigureRaster } from "./figure-raster";
import { PaperPresenter } from "./paper-presenter";
import { usePaperExport } from "./paper-export";
import { PaperHeader } from "./paper-header";
import { Bibliography, Cite } from "./cite";
import { usePaperTerm } from "./paper-term";
import { PaperEquation } from "./paper-equation";
import { PaperOutline, PaperSection, SecRef } from "./paper-section";
import { usePaperNavigate } from "./paper-navigate";
import type { FigureRasterProps, PaperMode, ProcessStep } from "./paper.types";

// 素材：Vaswani et al., "Attention Is All You Need"（arXiv:1706.03762）。
// 图 1 按原文架构图重绘；图 2 的注意力权重是手设的示意数据，不是训练好的模型输出；
// 图 3 的位置编码按原文公式 (2) 现算。
// 论文正文保留英文，与原文版式一致。

// ── 图 1：Transformer 架构 ──

const ARCH_STEPS: ProcessStep[] = [
  {
    key: "a",
    label: "Input embedding",
    description: "(a) Tokens are embedded and summed with sinusoidal positional encodings.",
  },
  {
    key: "b",
    label: "Encoder self-attention",
    description:
      "(b) Every position attends to all positions of the previous layer, inside a residual connection and layer normalization.",
  },
  {
    key: "c",
    label: "Feed-forward, ×N",
    description: "(c) Position-wise feed-forward network. With (b) it forms one encoder layer, stacked N = 6 times.",
  },
  {
    key: "d",
    label: "Masked self-attention",
    description: "(d) Decoder self-attention is masked so position i only attends to positions before i.",
  },
  {
    key: "e",
    label: "Encoder–decoder attention",
    description: "(e) Queries come from the decoder; keys and values come from the encoder output.",
  },
  {
    key: "f",
    label: "Output probabilities",
    description: "(f) Feed-forward, linear projection and softmax produce next-token probabilities.",
  },
];

const EDGE =
  "fill-none stroke-muted-foreground [stroke-width:1.3] group-data-[phase=on]/step:stroke-primary";
const FLOW =
  "group-data-[phase=on]/step:[stroke-dasharray:5_4] group-data-[phase=on]/step:motion-safe:animate-[hulian-paper-flow_0.9s_linear_infinite]";
const HEAD = "fill-muted-foreground group-data-[phase=on]/step:fill-primary";
const BOX =
  "stroke-muted-foreground [stroke-width:1.1] group-data-[phase=on]/step:stroke-primary group-data-[phase=on]/step:[stroke-width:2]";
const TEXT = "fill-foreground text-[13px]";
const SMALL = "fill-muted-foreground text-[11px]";

type Dir = "up" | "left" | "right";

/** 一条带箭头的连线：d 画线，(x, y) 是箭头尖。不用 SVG marker，分图里重复渲染也不会撞 id。 */
function Arrow({ d, x, y, dir = "up", flow = true }: { d: string; x: number; y: number; dir?: Dir; flow?: boolean }) {
  const head =
    dir === "up"
      ? `${x},${y} ${x - 3.5},${y + 7} ${x + 3.5},${y + 7}`
      : dir === "left"
        ? `${x},${y} ${x + 7},${y - 3.5} ${x + 7},${y + 3.5}`
        : `${x},${y} ${x - 7},${y - 3.5} ${x - 7},${y + 3.5}`;
  return (
    <>
      <path d={d} className={`${EDGE} ${flow ? FLOW : ""}`} />
      <polygon points={head} className={HEAD} />
    </>
  );
}

function Line({ d, flow = true }: { d: string; flow?: boolean }) {
  return <path d={d} className={`${EDGE} ${flow ? FLOW : ""}`} />;
}

function Block({
  x,
  y,
  h,
  fill,
  lines,
}: {
  x: number;
  y: number;
  h: number;
  fill: string;
  lines: string[];
}) {
  const cx = x + 70;
  const first = y + h / 2 + 4.5 - ((lines.length - 1) * 15) / 2;
  return (
    <>
      <rect x={x} y={y} width={140} height={h} rx={5} className={`${BOX} ${fill}`} />
      {lines.map((line, i) => (
        <text key={line} x={cx} y={first + i * 15} textAnchor="middle" className={TEXT}>
          {line}
        </text>
      ))}
    </>
  );
}

function AddNorm({ x, y }: { x: number; y: number }) {
  return <Block x={x} y={y} h={24} fill="fill-subtle" lines={["Add & Norm"]} />;
}

/** 输入嵌入 + 位置编码（编码器 / 解码器各一份，side 决定「Positional Encoding」写在哪一侧）。 */
function EmbedStack({ cx, label, side }: { cx: number; label: string; side: "left" | "right" }) {
  const wave = side === "left" ? cx - 46 : cx + 46;
  const textX = side === "left" ? cx - 66 : cx + 66;
  const anchor = side === "left" ? "end" : "start";
  return (
    <>
      <Arrow d={`M${cx} 674V658`} x={cx} y={652} />
      <Block x={cx - 70} y={622} h={30} fill="fill-danger-subtle" lines={[label]} />
      <Arrow d={`M${cx} 622V604`} x={cx} y={598} />
      <circle cx={cx} cy={586} r={11} className="fill-bg stroke-muted-foreground [stroke-width:1.2]" />
      <path d={`M${cx - 7} 586H${cx + 7}M${cx} 579V593`} className="fill-none stroke-muted-foreground [stroke-width:1.3]" />
      <circle cx={wave} cy={586} r={13} className="fill-bg stroke-muted-foreground [stroke-width:1.2]" />
      <path d={`M${wave - 10} 586q2.5 -8 5 0t5 0t5 0t5 0`} className="fill-none stroke-muted-foreground [stroke-width:1.3]" />
      <path
        d={side === "left" ? `M${wave + 13} 586H${cx - 11}` : `M${wave - 13} 586H${cx + 11}`}
        className="fill-none stroke-muted-foreground [stroke-width:1.3]"
      />
      <text x={textX} y={582} textAnchor={anchor} className={TEXT}>
        Positional
      </text>
      <text x={textX} y={596} textAnchor={anchor} className={TEXT}>
        Encoding
      </text>
    </>
  );
}

/** 从 ⊕ 往上分成 Q、K、V 三路进注意力块。 */
function Fork({ cx, top }: { cx: number; top: number }) {
  return (
    <>
      <Line d={`M${cx} 575V546`} />
      {[cx - 30, cx, cx + 30].map((x) => (
        <Arrow key={x} d={x === cx ? `M${cx} 546V${top + 7}` : `M${cx} 546H${x}V${top + 7}`} x={x} y={top} />
      ))}
    </>
  );
}

function TransformerArchitecture() {
  return (
    <svg
      viewBox="0 0 600 704"
      role="img"
      aria-label="Transformer architecture: encoder on the left, decoder on the right"
      className="mx-auto block h-auto w-full max-w-[540px]"
    >
      <FigureStep at="b c">
        <rect x={80} y={330} width={180} height={232} rx={10} className="fill-foreground/[0.03] stroke-muted-foreground [stroke-width:1.1]" />
        <text x={72} y={452} textAnchor="end" className={TEXT}>
          N×
        </text>
      </FigureStep>
      <FigureStep at="d e f">
        <rect x={340} y={172} width={180} height={390} rx={10} className="fill-foreground/[0.03] stroke-muted-foreground [stroke-width:1.1]" />
        <text x={528} y={372} className={TEXT}>
          N×
        </text>
      </FigureStep>

      <FigureStep at="a">
        <text x={170} y={690} textAnchor="middle" className={TEXT}>
          Inputs
        </text>
        <EmbedStack cx={170} label="Input Embedding" side="left" />
      </FigureStep>

      <FigureStep at="b">
        <Fork cx={170} top={532} />
        <Arrow d="M170 558H92V462H93" x={100} y={462} dir="right" flow={false} />
        <Block x={100} y={490} h={42} fill="fill-warning-subtle" lines={["Multi-Head", "Attention"]} />
        <Arrow d="M170 490V481" x={170} y={474} />
        <AddNorm x={100} y={450} />
      </FigureStep>

      <FigureStep at="c">
        <Arrow d="M170 450V432" x={170} y={425} />
        <Arrow d="M170 438H92V357H93" x={100} y={357} dir="right" flow={false} />
        <Block x={100} y={385} h={40} fill="fill-info-subtle" lines={["Feed", "Forward"]} />
        <Arrow d="M170 385V376" x={170} y={369} />
        <AddNorm x={100} y={345} />
      </FigureStep>

      <FigureStep at="d">
        <text x={430} y={684} textAnchor="middle" className={TEXT}>
          Outputs
        </text>
        <text x={430} y={699} textAnchor="middle" className={SMALL}>
          (shifted right)
        </text>
        <EmbedStack cx={430} label="Output Embedding" side="right" />
        <Fork cx={430} top={532} />
        <Arrow d="M430 558H508V462H507" x={500} y={462} dir="left" flow={false} />
        <Block x={360} y={490} h={42} fill="fill-warning-subtle" lines={["Masked Multi-Head", "Attention"]} />
        <Arrow d="M430 490V481" x={430} y={474} />
        <AddNorm x={360} y={450} />
      </FigureStep>

      <FigureStep at="e">
        <Line d="M170 345V300H300V415H430" />
        <Arrow d="M430 415V409" x={430} y={402} />
        <Arrow d="M390 415V409" x={390} y={402} />
        <Arrow d="M430 450V432H470V409" x={470} y={402} />
        <Arrow d="M430 440H508V332H507" x={500} y={332} dir="left" flow={false} />
        <Block x={360} y={360} h={42} fill="fill-warning-subtle" lines={["Multi-Head", "Attention"]} />
        <Arrow d="M430 360V351" x={430} y={344} />
        <AddNorm x={360} y={320} />
        <text x={296} y={292} textAnchor="middle" className={SMALL}>
          K, V
        </text>
        <text x={476} y={428} className={SMALL}>
          Q
        </text>
      </FigureStep>

      <FigureStep at="f">
        <Arrow d="M430 320V297" x={430} y={290} />
        <Arrow d="M430 308H508V222H507" x={500} y={222} dir="left" flow={false} />
        <Block x={360} y={250} h={40} fill="fill-info-subtle" lines={["Feed", "Forward"]} />
        <Arrow d="M430 250V241" x={430} y={234} />
        <AddNorm x={360} y={210} />
        <Arrow d="M430 210V160" x={430} y={153} />
        <Block x={360} y={125} h={28} fill="fill-success-subtle" lines={["Linear"]} />
        <Arrow d="M430 125V115" x={430} y={108} />
        <Block x={360} y={80} h={28} fill="fill-warning-subtle" lines={["Softmax"]} />
        <Arrow d="M430 80V67" x={430} y={60} />
        <text x={430} y={34} textAnchor="middle" className={TEXT}>
          Output
        </text>
        <text x={430} y={50} textAnchor="middle" className={TEXT}>
          Probabilities
        </text>
      </FigureStep>
    </svg>
  );
}

/** 论文是英文：图注前缀和自动引用用英文，步骤按钮等控件仍跟随界面语言。 */
const EN_LABELS = { figure: "Figure", separator: ": ", abstract: "Abstract", references: "References", equation: "Eq." };

/** 论文正文的排版（示例自带，P0 的 Paper 只管状态与形态，不接管正文样式）。 */
function Body({ children }: { children: ReactNode }) {
  return (
    <div lang="en" className="mx-auto max-w-[680px] text-[15px] leading-relaxed [&_p]:m-0 [&_p]:text-justify [&_p]:hyphens-auto [&_p+p]:indent-6">
      {children}
    </div>
  );
}

function ModeSwitch() {
  const [mode, setMode] = usePaperMode();
  return (
    <div className="mb-4 flex justify-end font-sans print:hidden">
      <Segmented
        size="sm"
        value={mode}
        onValueChange={(v) => setMode(v as PaperMode)}
        items={[
          { value: "read", label: "阅读" },
          { value: "print", label: "打印预览" },
        ]}
      />
    </div>
  );
}

function ArchitectureSection({ id }: { id: string }) {
  return (
    <>
      <p>
        <b>Encoder.</b> Input tokens are first embedded and summed with positional encodings{" "}
        <FigRef to={id} state="a">Figure 1(a)</FigRef>. Each of the N = 6 encoder layers has a multi-head
        self-attention sub-layer <FigRef to={id} state="b">Figure 1(b)</FigRef> and a position-wise
        feed-forward network <FigRef to={id} state="c">Figure 1(c)</FigRef>.
      </p>
      <p>
        <b>Decoder.</b> Its self-attention is masked <FigRef to={id} state="d">Figure 1(d)</FigRef>, a
        further sub-layer attends over the encoder output <FigRef to={id} state="e">Figure 1(e)</FigRef>,
        and a linear layer with softmax yields next-token probabilities{" "}
        <FigRef to={id} state="f">Figure 1(f)</FigRef>. The whole model is shown in{" "}
        <FigRef to={id} state="all" />.
      </p>
      <ProcessFigure
        id={id}
        steps={ARCH_STEPS}
        caption="The Transformer – model architecture."
        overviewDescription="All stages shown. In print, stages (a)–(f) appear as sub-figures."
      >
        <TransformerArchitecture />
      </ProcessFigure>
    </>
  );
}

function ArchitectureDemo({ id = "transformer", defaultMode = "read" }: { id?: string; defaultMode?: PaperMode }) {
  return (
    <Paper defaultMode={defaultMode} labels={EN_LABELS} className="w-full">
      <ModeSwitch />
      <Body>
        <ArchitectureSection id={id} />
      </Body>
    </Paper>
  );
}

// ── 图 2：缩放点积注意力（参数图） ──

const TOKENS = ["The", "animal", "didn’t", "cross", "the", "street", "because", "it", "was", "too", "tired", "."];
/** 查询词 “it” 对每个词的相似度（手设，已按方差 1 归一）。 */
const SCORES = [-0.1, 1.8, -0.6, -0.2, -0.25, 0.9, -0.3, 0.55, -0.4, -0.5, 0.8, -1];

interface AttentionState {
  dk: number;
  scaled: boolean;
}

const ATTENTION_STATES: Record<string, AttentionState> = {
  scaled64: { dk: 64, scaled: true },
  raw4: { dk: 4, scaled: false },
  raw512: { dk: 512, scaled: false },
  scaled512: { dk: 512, scaled: true },
};

function softmax(state: AttentionState) {
  const f = state.scaled ? 1 : Math.sqrt(state.dk);
  const logits = SCORES.map((s) => s * f);
  const max = Math.max(...logits);
  const e = logits.map((v) => Math.exp(v - max));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
}

function AttentionBars({ state }: { state: AttentionState }) {
  const w = softmax(state);
  const x = (i: number) => 30 + i * 50;
  return (
    <svg viewBox="0 0 600 150" role="img" aria-label="Softmax weights from the query “it” to every token" className="block h-auto w-full">
      <line x1={8} x2={592} y1={100.5} y2={100.5} className="stroke-border" />
      {w.map((p, i) => {
        const h = Math.max(1, p * 84);
        return (
          <g key={TOKENS[i] + i}>
            <rect x={x(i) - 13} y={100 - h} width={26} height={h} className="fill-primary transition-all duration-300 motion-reduce:transition-none" />
            {p >= 0.06 ? (
              <text x={x(i)} y={95 - h} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                {Math.round(p * 100)}%
              </text>
            ) : null}
            <text
              x={x(i)}
              y={122}
              textAnchor="middle"
              className={i === 7 ? "fill-warning text-[14px] font-bold" : "fill-foreground text-[14px]"}
            >
              {TOKENS[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** 缩放开关绑到公式 (1) 的 √dₖ 项上：悬停 / 聚焦任一边，另一边一起亮。 */
function ScaleToggle({ scaled, onToggle }: { scaled: boolean; onToggle: () => void }) {
  const term = usePaperTerm("dk");
  return (
    <Button
      size="xs"
      variant="outline"
      aria-pressed={scaled}
      onClick={onToggle}
      {...term.bind}
      className="data-[active]:border-primary data-[active]:text-primary"
    >
      {scaled ? "已缩放 ÷√dₖ" : "未缩放"}
    </Button>
  );
}

const ATTENTION_LATEX = String.raw`\mathrm{Attention}(Q,K,V)=\mathrm{softmax}\left(\frac{QK^{T}}{\term{dk}{\sqrt{d_k}}}\right)V`;

function AttentionSection({ id, equation = false }: { id: string; equation?: boolean }) {
  return (
    <>
      {equation ? (
        <>
          <p>
            We compute the dot products of the query with all keys, divide each by √d<sub>k</sub>, and apply a softmax
            to obtain the weights on the values:
          </p>
          <PaperEquation
            id={`${id}-eq`}
            terms={{
              dk: {
                label: "√dₖ：切换图 2 的缩放",
                figure: id,
                state: (s) => ({ ...(s as AttentionState), scaled: !(s as AttentionState).scaled }),
              },
            }}
          >
            {ATTENTION_LATEX}
          </PaperEquation>
        </>
      ) : null}
      <p>
        {/* 引用不写死图号：单独演示时这是图 1，放进整篇论文里是图 2，交给 FigRef 自动取号。 */}
        For small d<sub>k</sub> scaling makes little difference (<FigRef to={id} state="raw4" />, d<sub>k</sub> = 4).
        For large d<sub>k</sub> the dot products grow large in magnitude and push the softmax into regions with
        extremely small gradients: unscaled, nearly all weight collapses onto one key (
        <FigRef to={id} state="raw512" />, unscaled). Dividing by √d<sub>k</sub> restores a usable distribution (
        <FigRef to={id} state="scaled512" />, scaled).
      </p>
      <PaperFigure
        id={id}
        states={ATTENTION_STATES}
        caption="Scaled dot-product attention for the query “it”. Weights are illustrative, computed from hand-set similarity scores."
        describe={(s) => `d_k = ${s.dk}, ${s.scaled ? "scaled by 1/√d_k" : "unscaled"}; largest weight ${Math.max(...softmax(s)).toFixed(2)}.`}
        controls={(fig) => (
          <>
            <span>d<sub>k</sub></span>
            {[1, 4, 16, 64, 512].map((dk) => (
              <Button
                key={dk}
                size="xs"
                variant={fig.state.dk === dk ? "solid" : "ghost"}
                aria-pressed={fig.state.dk === dk}
                onClick={() => fig.setState({ ...fig.state, dk })}
                className="tabular-nums"
              >
                {dk}
              </Button>
            ))}
            <ScaleToggle scaled={fig.state.scaled} onToggle={() => fig.setState({ ...fig.state, scaled: !fig.state.scaled })} />
          </>
        )}
      >
        {(state) => <AttentionBars state={state} />}
      </PaperFigure>
    </>
  );
}

function AttentionDemo() {
  return (
    <Paper labels={EN_LABELS} className="w-full">
      <Body>
        <AttentionSection id="attention" />
      </Body>
    </Paper>
  );
}

// ── 图 3：正弦位置编码（栅格图） ──

const PE_DIMS = 128;
const PE_POSITIONS = 64;

/** 原文公式 (2)：偶数维 sin、奇数维 cos，第 i 对的频率是 1 / 10000^(2i/d_model)。 */
function encoding(pos: number, dim: number) {
  const even = dim - (dim % 2);
  const angle = pos / 10000 ** (even / PE_DIMS);
  return dim % 2 === 0 ? Math.sin(angle) : Math.cos(angle);
}

function wavelength(dim: number) {
  return 2 * Math.PI * 10000 ** ((dim - (dim % 2)) / PE_DIMS);
}

type Rgba = readonly [number, number, number, number];

/** 发散色：0 是底色，|v| 越大越接近端点色。 */
function diverging(v: number, positive: Rgba, negative: Rgba, zero: Rgba): [number, number, number] {
  const end = v >= 0 ? positive : negative;
  const t = Math.min(1, Math.abs(v));
  return [0, 1, 2].map((j) => Math.round(zero[j] + (end[j] - zero[j]) * t)) as [number, number, number];
}

function palette(color: (css: string) => Rgba) {
  return [color("var(--color-chart-1)"), color("var(--color-chart-3)"), color("var(--color-bg)")] as const;
}

/** 热力图：行是位置，列是维度，一个像素一个数据格。模块级常量：引用不变就不重画。 */
const drawEncoding: FigureRasterProps["draw"] = (ctx, { width, height, color }) => {
  const [positive, negative, zero] = palette(color);
  const image = ctx.createImageData(width, height);
  for (let pos = 0; pos < height; pos++) {
    for (let dim = 0; dim < width; dim++) {
      const o = (pos * width + dim) * 4;
      image.data.set([...diverging(encoding(pos, dim), positive, negative, zero), 255], o);
    }
  }
  ctx.putImageData(image, 0, 0);
};

/** 色标：从 −1 到 +1。 */
const drawScale: FigureRasterProps["draw"] = (ctx, { width, height, color }) => {
  const [positive, negative, zero] = palette(color);
  const image = ctx.createImageData(width, height);
  for (let x = 0; x < width; x++) {
    const rgb = diverging((x / (width - 1)) * 2 - 1, positive, negative, zero);
    for (let y = 0; y < height; y++) image.data.set([...rgb, 255], (y * width + x) * 4);
  }
  ctx.putImageData(image, 0, 0);
};

interface EncodingState {
  dim: number;
}

const ENCODING_STATES: Record<string, EncodingState> = {
  c4: { dim: 4 },
  c40: { dim: 40 },
  c100: { dim: 100 },
};

const HEAT = { x: 4, y: 4, width: 512, height: 176 };
const CELL = HEAT.width / PE_DIMS;
const CURVE = { zero: 282, amplitude: 42 };

function PositionalEncodingPlot({ state, interactive, onPick }: { state: EncodingState; interactive: boolean; onPick: (dim: number) => void }) {
  const { dim } = state;
  const curve = Array.from({ length: PE_POSITIONS }, (_, pos) => {
    const x = 8 + pos * 8;
    const y = CURVE.zero - encoding(pos, dim) * CURVE.amplitude;
    return `${pos ? "L" : "M"}${x} ${y.toFixed(2)}`;
  }).join("");
  // 在热力图上移动 / 点按选列（只在阅读形态）。键盘走图下方的滑块。
  const pick = (event: PointerEvent<SVGRectElement>) => {
    if (event.pointerType !== "mouse" && event.buttons === 0 && event.type === "pointermove") return;
    const r = event.currentTarget.getBoundingClientRect();
    const next = Math.floor(((event.clientX - r.left) / r.width) * PE_DIMS);
    onPick(Math.max(0, Math.min(PE_DIMS - 1, next)));
  };
  return (
    <svg
      viewBox="0 0 520 352"
      role="img"
      aria-label={`Heatmap of positional encodings, 64 positions by 128 dimensions; dimension ${dim} is selected and traced below`}
      className="block h-auto w-full"
    >
      <FigureRaster {...HEAT} resolution={[PE_DIMS, PE_POSITIONS]} pixelated draw={drawEncoding} />
      <rect {...HEAT} className="fill-none stroke-border" />
      <rect
        x={HEAT.x + dim * CELL}
        y={HEAT.y}
        width={CELL}
        height={HEAT.height}
        className="fill-none stroke-foreground [stroke-width:1.5] transition-[x] duration-200 motion-reduce:transition-none"
      />
      {interactive ? (
        <rect
          {...HEAT}
          aria-hidden
          onPointerDown={pick}
          onPointerMove={pick}
          className="cursor-crosshair touch-none fill-transparent"
        />
      ) : null}
      <g className="fill-muted-foreground font-sans text-[11px]">
        <text x={4} y={196}>dimension 0</text>
        <text x={260} y={196} textAnchor="middle">rows: position 0 → 63</text>
        <text x={516} y={196} textAnchor="end">dimension 127</text>
        <text x={20} y={222} textAnchor="end">−1</text>
        <text x={152} y={222}>+1</text>
        <text x={516} y={222} textAnchor="end">
          dimension {dim} across positions
        </text>
        <text x={4} y={346}>pos 0</text>
        <text x={516} y={346} textAnchor="end">pos 63</text>
      </g>
      <FigureRaster x={24} y={214} width={124} height={10} resolution={[128, 1]} draw={drawScale} />
      <line x1={8} x2={512} y1={CURVE.zero} y2={CURVE.zero} className="stroke-border" />
      <path d={curve} className="fill-none stroke-primary [stroke-width:2] [stroke-linejoin:round]" />
    </svg>
  );
}

function describeEncoding({ dim }: EncodingState) {
  const lambda = wavelength(dim);
  const shown = lambda < 1000 ? lambda.toFixed(1) : Math.round(lambda).toLocaleString("en");
  const periods = lambda > PE_POSITIONS ? "less than one period over the 64 positions shown" : `about ${(PE_POSITIONS / lambda).toFixed(1)} periods over 64 positions`;
  return `Dimension ${dim} (${dim % 2 ? "cos" : "sin"}, i = ${(dim - (dim % 2)) / 2}): wavelength ≈ ${shown} positions, ${periods}.`;
}

function EncodingSection({ id }: { id: string }) {
  return (
    <>
      <p>
        {/* 同注意力那段：单独演示是图 1，整篇里是图 3，图号交给 FigRef。 */}
        Each dimension of the positional encoding corresponds to a sinusoid, and the wavelengths form a geometric
        progression from 2π to 10000·2π (<FigRef to={id} />). Low dimensions oscillate quickly along the sequence (
        <FigRef to={id} state="c4" />, i = 2), while higher dimensions change slowly (
        <FigRef to={id} state="c40" />, i = 20) and barely move within 64 positions (
        <FigRef to={id} state="c100" />, i = 50).
      </p>
      <PaperFigure
        id={id}
        states={ENCODING_STATES}
        printSubfigures={["c4", "c40", "c100"]}
        subfigureLabel={(key, i) => `(${"abc"[i]}) dimension ${ENCODING_STATES[key].dim}`}
        caption={
          <>
            Sinusoidal positional encodings for 64 positions with <i>d</i>
            <sub>model</sub> = 128, blue positive and orange negative. The outlined column is the selected dimension; the
            curve traces it across positions.
          </>
        }
        describe={describeEncoding}
        controls={(fig) => (
          <>
            <span aria-hidden className="tabular-nums">维度 {fig.state.dim}</span>
            <Slider
              aria-label="维度"
              min={0}
              max={PE_DIMS - 1}
              value={fig.state.dim}
              onValueChange={(v) => fig.setState({ dim: typeof v === "number" ? v : v[0] })}
              className="min-w-40 flex-1"
            />
            <span className="w-full sm:w-auto">也可以在热力图上移动或点按</span>
          </>
        )}
      >
        {(state, fig) => (
          <PositionalEncodingPlot
            state={state}
            interactive={fig.mode === "read"}
            onPick={(dim) => fig.setState({ dim })}
          />
        )}
      </PaperFigure>
    </>
  );
}

function EncodingDemo() {
  return (
    <Paper labels={EN_LABELS} className="w-full">
      <ModeSwitch />
      <Body>
        <EncodingSection id="encoding" />
      </Body>
      <ExportToolbar
        figure="encoding"
        keys={Object.keys(ENCODING_STATES)}
        label={(key) => `维度 ${ENCODING_STATES[key].dim}`}
      />
    </Paper>
  );
}

// ── 标题区与参考文献 ──

const AUTHORS = [
  { name: "Ashish Vaswani", affiliation: "Google Brain" },
  { name: "Noam Shazeer", affiliation: "Google Brain" },
  { name: "Niki Parmar", affiliation: "Google Research" },
  { name: "Jakob Uszkoreit", affiliation: "Google Research" },
  { name: "Llion Jones", affiliation: "Google Research" },
  { name: "Aidan N. Gomez", affiliation: "University of Toronto" },
  { name: "Łukasz Kaiser", affiliation: "Google Brain" },
  { name: "Illia Polosukhin" },
];

const REFERENCES = [
  {
    id: "hochreiter1997",
    content: (
      <>
        Sepp Hochreiter and Jürgen Schmidhuber. Long short-term memory. <i>Neural Computation</i>, 9(8):1735–1780,
        1997.
      </>
    ),
  },
  {
    id: "sutskever2014",
    content: (
      <>
        Ilya Sutskever, Oriol Vinyals, and Quoc V. Le. Sequence to sequence learning with neural networks. In{" "}
        <i>Advances in Neural Information Processing Systems</i>, 2014.
      </>
    ),
  },
  {
    id: "bahdanau2014",
    content: (
      <>
        Dzmitry Bahdanau, Kyunghyun Cho, and Yoshua Bengio. Neural machine translation by jointly learning to align
        and translate. <i>CoRR</i>, abs/1409.0473, 2014.
      </>
    ),
  },
  {
    id: "gehring2017",
    content: (
      <>
        Jonas Gehring, Michael Auli, David Grangier, Denis Yarats, and Yann N. Dauphin. Convolutional sequence to
        sequence learning. <i>arXiv preprint</i> arXiv:1705.03122, 2017.
      </>
    ),
  },
];

function HeaderDemo() {
  return (
    <Paper labels={EN_LABELS} className="w-full">
      <Body>
        <PaperHeader
          title="Attention Is All You Need"
          authors={AUTHORS}
          meta="31st Conference on Neural Information Processing Systems (NIPS 2017)"
          abstract="The dominant sequence transduction models are based on complex recurrent or convolutional neural networks that include an encoder and a decoder. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely."
        />
        <p>
          Recurrent models have been the standard approach to sequence modeling and transduction problems such as
          machine translation <Cite to={["hochreiter1997", "sutskever2014"]} />. Attention mechanisms let a model
          relate positions regardless of their distance <Cite to="bahdanau2014" />, and most competitive models have
          an encoder–decoder structure <Cite to={["bahdanau2014", "gehring2017", "sutskever2014"]} />.
        </p>
        <Bibliography entries={REFERENCES} />
      </Body>
    </Paper>
  );
}

// ── 公式与图联动 ──

const PE_LATEX = String.raw`\begin{aligned}PE_{(pos,2i)}&=\sin\left(pos/10000^{2i/d_{\mathrm{model}}}\right)\\PE_{(pos,2i+1)}&=\cos\left(pos/10000^{2i/d_{\mathrm{model}}}\right)\end{aligned}`;

function EquationDemo() {
  return (
    <Paper labels={EN_LABELS} className="w-full">
      <ModeSwitch />
      <Body>
        <AttentionSection id="attention-equation" equation />
        <p>
          Since the model contains no recurrence, we add sinusoidal positional encodings to the input embeddings{" "}
          <EqRef to="pe-eq" />. Unlike the scaling in <EqRef to="attention-equation-eq" />, they carry no learned
          parameters.
        </p>
        <PaperEquation id="pe-eq">{PE_LATEX}</PaperEquation>
      </Body>
    </Paper>
  );
}

// ── 逐状态导出 SVG ──

const EXPORT_KEYS = [...ARCH_STEPS.map((s) => s.key), "all"];

function ExportToolbar({
  figure,
  keys = EXPORT_KEYS,
  label = (key) => (key === "all" ? "全部" : `(${key})`),
}: {
  figure: string;
  keys?: readonly string[];
  label?: (key: string) => string;
}) {
  const { exportFigureSvg } = usePaperExport();
  const [preview, setPreview] = useState<{ key: string; url: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview.url);
  }, [preview]);

  const run = async (key: string) => {
    setError(null);
    try {
      const svg = await exportFigureSvg(figure, key, { background: "white" });
      const blob = new Blob([svg], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${figure}-${key}.svg`;
      a.click();
      setPreview({ key, url, size: blob.size });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="mt-2 font-sans text-sm text-muted-foreground print:hidden">
      <div className="flex flex-wrap items-center gap-1">
        <span className="mr-1">导出 SVG</span>
        {keys.map((key) => (
          <Button key={key} size="xs" variant="outline" onClick={() => run(key)}>
            {label(key)}
          </Button>
        ))}
      </div>
      {error ? <p className="mt-2 text-danger">{error}</p> : null}
      {preview ? (
        <figure className="mx-0 mt-3">
          <img
            src={preview.url}
            alt={`导出的 (${preview.key})`}
            className="mx-auto block h-auto w-full max-w-[360px] rounded-[var(--radius)] border border-border"
          />
          <figcaption className="mt-1 text-center text-xs">
            导出结果 {label(preview.key)} · {(preview.size / 1024).toFixed(1)} KB · 以 &lt;img&gt;
            加载，已不依赖页面的 CSS
          </figcaption>
        </figure>
      ) : null}
    </div>
  );
}

function ExportDemo() {
  return (
    <Paper labels={EN_LABELS} className="w-full">
      <Body>
        <ProcessFigure
          id="transformer-export"
          steps={ARCH_STEPS}
          caption="The Transformer – model architecture."
          overviewDescription="All stages shown."
        >
          <TransformerArchitecture />
        </ProcessFigure>
      </Body>
      <ExportToolbar figure="transformer-export" />
    </Paper>
  );
}

// ── 答辩演示：同一篇论文里的两张图串成一组幻灯片 ──

function PresenterDemo() {
  return (
    <Paper labels={EN_LABELS} className="w-full">
      <div className="mb-4 flex justify-end font-sans print:hidden">
        <PaperPresenter
          title="Attention Is All You Need"
          trigger={<Button size="sm">演示 ▶</Button>}
        />
      </div>
      <Body>
        <ArchitectureSection id="transformer-present" />
        <AttentionSection id="attention-present" />
        <EncodingSection id="encoding-present" />
      </Body>
    </Paper>
  );
}

// ── 章节、目录与命令式跳转 ──

function QuickJumpBar() {
  const nav = usePaperNavigate();
  return (
    <div className="mb-4 flex flex-wrap items-center gap-1.5 font-sans print:hidden">
      <span className="text-xs text-muted-foreground">快捷跳转：</span>
      <Button size="xs" variant="outline" onClick={() => nav.section("sec-intro")}>
        跳到第 1 节
      </Button>
      <Button size="xs" variant="outline" onClick={() => nav.section("sec-attention")}>
        跳到第 2.1 节
      </Button>
      <Button size="xs" variant="outline" onClick={() => nav.figure("sec-fig", "raw512")}>
        跳到图（未缩放）
      </Button>
    </div>
  );
}

function SectionOutlineDemo() {
  return (
    <Paper labels={EN_LABELS} className="w-full">
      <ModeSwitch />
      <QuickJumpBar />
      <div className="grid gap-6 md:grid-cols-[180px_1fr]">
        <aside className="md:border-r md:border-border md:pr-4">
          <PaperOutline />
        </aside>
        <Body>
          <PaperSection id="sec-intro" title="Introduction">
            <p>
              Sequence transduction models traditionally rely on recurrence. We detail the architecture in{" "}
              <SecRef to="sec-arch" /> and analyze scaling behavior in <SecRef to="sec-attention" />.
            </p>
          </PaperSection>
          <PaperSection id="sec-arch" title="Model Architecture">
            <p>
              The Transformer follows an encoder–decoder layout built entirely on stacked attention and point-wise
              feed-forward layers.
            </p>
            <PaperSection id="sec-attention" title="Scaled Dot-Product Attention">
              <AttentionSection id="sec-fig" />
            </PaperSection>
            <PaperSection id="sec-summary" title="Summary" numbered={false}>
              <p>
                Unnumbered sections remain reachable via <SecRef to="sec-summary" /> and appear in{" "}
                <code>PaperOutline</code> without a numeric prefix.
              </p>
            </PaperSection>
          </PaperSection>
        </Body>
      </div>
    </Paper>
  );
}

const archCode = `<Paper>
  <p>
    … a multi-head self-attention sub-layer
    <FigRef to="transformer" state="b">Figure 1(b)</FigRef> …
  </p>
  <ProcessFigure
    id="transformer"
    steps={[
      { key: "a", label: "Input embedding", description: "(a) …" },
      { key: "b", label: "Encoder self-attention", description: "(b) …" },
      // …
    ]}
    caption="The Transformer – model architecture."
  >
    <svg viewBox="0 0 600 704">
      <FigureStep at="a">{/* 输入嵌入 + 位置编码 */}</FigureStep>
      <FigureStep at="b">
        <rect className="stroke-muted-foreground group-data-[phase=on]/step:stroke-primary" … />
      </FigureStep>
      <FigureStep at="b c">{/* 编码器外框，属于两步 */}</FigureStep>
    </svg>
  </ProcessFigure>
</Paper>`;

const attentionCode = `<PaperFigure
  id="attention"
  states={{
    scaled64: { dk: 64, scaled: true },
    raw512: { dk: 512, scaled: false },
    scaled512: { dk: 512, scaled: true },
  }}
  caption="Scaled dot-product attention for the query “it”."
  describe={(s) => \`d_k = \${s.dk}, \${s.scaled ? "scaled" : "unscaled"}\`}
  controls={(fig) => (
    <Button onClick={() => fig.setState({ ...fig.state, scaled: !fig.state.scaled })}>
      切换缩放
    </Button>
  )}
>
  {(state) => <AttentionBars state={state} />}
</PaperFigure>

<FigRef to="attention" state="raw512">Figure 2, unscaled</FigRef>`;

const presenterCode = `<Paper>
  <PaperPresenter
    title="Attention Is All You Need"
    trigger={<Button>演示 ▶</Button>}
    // 默认：按文档顺序串起每张图的预设（流程图各步 + 全部）
    // slides={[{ figure: "attention", state: "raw512" }, …]} 可以改写顺序
  />
  <ProcessFigure id="transformer" steps={steps} caption="…">…</ProcessFigure>
  <PaperFigure
    id="attention"
    states={presets}
    presentStates={["scaled64", "raw512", "scaled512"]}
    caption="…"
  >
    {(state) => <AttentionBars state={state} />}
  </PaperFigure>
</Paper>`;

const equationCode = `// PaperEquation 从 @hulianui/ui/math 引入（KaTeX 不进主入口）
<Paper>
  <p>… as shown in <EqRef to="attention-eq" /></p> {/* 正文显示「公式 (1)」，点击滚到公式并描边 */}
  <PaperEquation
    id="attention-eq" // 不传 number：和图号一样自动编号；number="A.1" 手写覆盖，number={null} 不编号
    terms={{
      dk: {
        label: "√dₖ：切换图 2 的缩放",
        figure: "attention",
        state: (s) => ({ ...s, scaled: !s.scaled }), // 或预设名 "scaled512"
      },
    }}
  >
    {String.raw\`\\mathrm{softmax}\\left(\\frac{QK^T}{\\term{dk}{\\sqrt{d_k}}}\\right)V\`}
  </PaperEquation>

  <PaperFigure id="attention" states={presets} controls={(fig) => <ScaleToggle fig={fig} />} …>
    {(state) => <AttentionBars state={state} />}
  </PaperFigure>
</Paper>

function ScaleToggle({ fig }) {
  const term = usePaperTerm("dk"); // 悬停 / 聚焦时公式里的 √dₖ 一起亮
  return (
    <Button {...term.bind} onClick={() => fig.setState({ ...fig.state, scaled: !fig.state.scaled })}>
      切换缩放
    </Button>
  );
}`;

const headerCode = `<Paper labels={{ figure: "Figure", separator: ": ", abstract: "Abstract", references: "References" }}>
  <PaperHeader
    title="Attention Is All You Need"
    authors={[{ name: "Ashish Vaswani", affiliation: "Google Brain" }, …]}
    meta="NIPS 2017"
    abstract="The dominant sequence transduction models …"
  />
  <p>
    … such as machine translation <Cite to={["hochreiter1997", "sutskever2014"]} />.
  </p>
  <Bibliography
    entries={[
      { id: "hochreiter1997", content: <>Sepp Hochreiter and Jürgen Schmidhuber. Long short-term memory. …</> },
      { id: "sutskever2014", content: <>Ilya Sutskever, Oriol Vinyals, and Quoc V. Le. …</> },
    ]}
  />
</Paper>`;

const exportCode = `function ExportButton({ figure, state }) {
  const { exportFigureSvg } = usePaperExport(); // 必须在 Paper 里
  return (
    <Button
      onClick={async () => {
        const svg = await exportFigureSvg(figure, state, { background: "white" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
        a.download = \`\${figure}-\${state}.svg\`;
        a.click();
      }}
    >
      导出 SVG
    </Button>
  );
}

<Paper>
  <ProcessFigure id="transformer" steps={steps} caption="…">…</ProcessFigure>
  <ExportButton figure="transformer" state="b" />
</Paper>`;

const rasterCode = `// 热力图画在图的 <svg> 里：坐标走 viewBox，打印分图、演示、导出 SVG 都照常工作
const drawEncoding = (ctx, { width, height, color }) => {
  const positive = color("var(--color-chart-1)"); // 按所在位置的主题解析成 RGBA
  const negative = color("var(--color-chart-3)");
  const zero = color("var(--color-bg)");
  const image = ctx.createImageData(width, height);
  // … 每个像素按 PE(pos, dim) 在 zero 与 positive / negative 之间插值
  ctx.putImageData(image, 0, 0);
}; // 模块级常量：引用不变就不重画

<PaperFigure
  id="encoding"
  states={{ c4: { dim: 4 }, c40: { dim: 40 }, c100: { dim: 100 } }}
  printSubfigures={["c4", "c40", "c100"]}
  caption="Sinusoidal positional encodings …"
  controls={(fig) => (
    <Slider aria-label="维度" min={0} max={127} value={fig.state.dim}
      onValueChange={(v) => fig.setState({ dim: v })} />
  )}
>
  {({ dim }) => (
    <svg viewBox="0 0 520 352">
      <FigureRaster x={4} y={4} width={512} height={176}
        resolution={[128, 64]} pixelated draw={drawEncoding} />
      <rect x={4 + dim * 4} y={4} width={4} height={176} className="fill-none stroke-foreground" />
      <path d={curveOf(dim)} className="fill-none stroke-primary" />
    </svg>
  )}
</PaperFigure>`;

const sectionCode = `function QuickJumpBar() {
  const nav = usePaperNavigate(); // 给按钮/菜单等交互控件命令式跳转
  return (
    <div className="flex gap-2">
      <Button size="xs" onClick={() => nav.section("sec-attention")}>跳到第 2.1 节</Button>
      <Button size="xs" onClick={() => nav.figure("sec-fig", "raw512")}>跳到图（未缩放）</Button>
    </div>
  );
}

<Paper>
  <QuickJumpBar />
  <PaperOutline />
  <PaperSection id="sec-intro" title="Introduction">
    <p>See <SecRef to="sec-arch" /> and <SecRef to="sec-attention" />.</p>
  </PaperSection>
  <PaperSection id="sec-arch" title="Model Architecture">
    <PaperSection id="sec-attention" title="Scaled Dot-Product Attention">
      <PaperFigure id="sec-fig" states={ATTENTION_STATES} caption="…">
        {(state) => <AttentionBars state={state} />}
      </PaperFigure>
    </PaperSection>
    <PaperSection id="sec-summary" title="Summary" numbered={false}>
      <p>…</p>
    </PaperSection>
  </PaperSection>
</Paper>`;

const printCode = `<Paper mode="print">
  <ProcessFigure
    id="transformer"
    steps={steps}
    caption="…"
    // 默认：主图画 "all"，每一步展开一张分图
    // printState="e" printSubfigures={["b", "e"]} 可以改
  >
    …
  </ProcessFigure>
</Paper>`;

export const paperShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "流程图：正文引用驱动讲解",
      description:
        "素材是《Attention Is All You Need》的架构图。点正文里的 Figure 1(b) 这类引用，图会切到那一步，必要时滚进视野并描边一下。当前步高亮，讲过的半透明，没讲到的很淡但不隐藏，读者始终看得到整张图。图下方可以逐步点、上一步 / 下一步、自动播放。右上角切到「打印预览」看投稿形态。",
      code: archCode,
      render: () => <ArchitectureDemo />,
    },
    {
      title: "参数图：预设加连续调节",
      description:
        "状态不只是步骤，也可以是一组参数。正文引用只认有名字的预设，控件用 setState 直接给值。这里演示缩放点积注意力：不除以 √dₖ 时，dₖ 越大，softmax 越集中到一个词上。权重是手设的示意数据。",
      code: attentionCode,
      render: () => <AttentionDemo />,
    },
    {
      title: "栅格图：热力图",
      description:
        "热力图、注意力矩阵这类逐像素的图用 FigureRaster：在离屏 canvas 上画，以 PNG 嵌进图的 <svg>。所以它跟矢量部分共用一套坐标，打印分图各画各的，演示时按舞台缩放，导出 SVG 时原样带走（一份混合 SVG）。颜色用 token 取，切换明暗会重画，导出总是亮色。这里是原文公式 (2) 的正弦位置编码：拖滑块或在热力图上移动选一个维度，下方曲线是它沿位置的取值。",
      code: rasterCode,
      render: () => <EncodingDemo />,
    },
    {
      title: "答辩演示",
      description:
        "点「演示 ▶」进入全屏演示：按文档顺序把每张图的预设串成一组幻灯片，←/→、空格、PageUp/PageDown 翻页，Esc 退出，焦点回到按钮。演示层用同一个「状态 → 画面」函数重画图，不搬动正文里的图，退出后正文停在原来那一步。演示里图的控件照常可用：点步骤按钮直接翻到那一页，调参数只影响当前页。",
      code: presenterCode,
      render: () => <PresenterDemo />,
    },
    {
      title: "公式与图联动",
      description:
        "公式 (1) 里用 \\term{dk}{…} 标出 √dₖ：点它切换图 2 的缩放，悬停或聚焦时图下方的缩放开关一起亮；反过来悬停开关，公式里的 √dₖ 也会亮。公式走 KaTeX，从 @hulianui/ui/math 引入，不进主入口。项上叠的是真按钮，键盘 Tab 得到、读屏念得出它会做什么。公式编号和图号一样用 CSS 计数器自动编号，服务端渲染、打印都有号；正文里的 EqRef 显示「公式 (N)」（英文论文是 Eq. (N)），点击滚到公式并描边。",
      code: equationCode,
      render: () => <EquationDemo />,
    },
    {
      title: "逐状态导出 SVG",
      description:
        "投稿时把每个状态的矢量图插进 Word，或转成 PDF 放进 LaTeX。导出时在屏幕外用同一个「状态 → 画面」函数画一遍，逐个元素读计算样式写成 SVG 属性，颜色换成十六进制，不再依赖页面的 CSS；默认按亮色主题导出，动画不进文件，正文里的图不受影响。下方预览是把导出的文件当 <img> 加载的样子。",
      code: exportCode,
      render: () => <ExportDemo />,
    },
    {
      title: "标题区与参考文献",
      description:
        "PaperHeader 排题目、作者、说明行和摘要，题目夹在上粗下细两条线之间。Bibliography 按条目顺序编号，正文里的 Cite 按 id 取号：引几条时排序去重，连续三条及以上压成 1–3。点编号滚到那条文献并描边一下。「摘要」「参考文献」两个标题跟随 Paper 的论文语言。",
      code: headerCode,
      render: () => <HeaderDemo />,
    },
    {
      title: "章节编号、目录与命令式导航",
      description:
        "PaperSection 支持嵌套层级自动编号（1、2、2.1）及 numbered={false} 无编号节；SecRef 自动按章节号生成正文引用；PaperOutline 自动收集目录并在打印态隐藏；usePaperNavigate 供按钮或菜单等交互控件命令式跳转到章节、图或公式。",
      code: sectionCode,
      render: () => <SectionOutlineDemo />,
    },
    {
      title: "打印形态",
      description:
        "投稿用的 PDF 形态：每张图定格在打印态，控件不渲染，引用变回正文文字，流程图的每一步展开成 (a)(b)(c)… 分图。浏览器真的打印时，Paper 会在打印前自动切到这个形态，打印完再切回。",
      code: printCode,
      render: () => <ArchitectureDemo id="transformer-print" defaultMode="print" />,
    },
  ],
  controls: [
    { prop: "mode", type: "select", options: ["read", "print"], defaultValue: "read", label: "形态" },
  ],
  states: [
    { name: "阅读", render: () => <ArchitectureDemo /> },
    { name: "打印", render: () => <ArchitectureDemo id="transformer-print" defaultMode="print" /> },
    { name: "参数图", render: () => <AttentionDemo /> },
    { name: "栅格图", render: () => <EncodingDemo /> },
    { name: "演示", render: () => <PresenterDemo /> },
  ],
  renderWithProps: (p) => (
    <ArchitectureDemo key={String(p.mode)} id="transformer-playground" defaultMode={p.mode as PaperMode} />
  ),
  toCode: (p) =>
    `<Paper${p.mode === "print" ? ' mode="print"' : ""}>\n  <ProcessFigure id="transformer" steps={steps} caption="…">\n    <TransformerArchitecture />\n  </ProcessFigure>\n</Paper>`,
};
