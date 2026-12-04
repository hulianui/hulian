import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  SequenceDiagram,
  StepsDiagram,
  estimateTextWidth,
  verifyDiagramSvg,
} from "../index";

function parseSimpleLinePath(d: string): Array<[number, number]> {
  const matches = d.matchAll(/[ML]\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g);
  return Array.from(matches, (m) => [Number(m[1]), Number(m[2])]);
}

describe("SequenceDiagram geometry & label layout (#487)", () => {
  it("insets arrows outside active activation bars and prevents long CJK/API labels from covering bars", () => {
    const { container } = render(
      <SequenceDiagram
        title="Worker Claim & Fetch Sequence"
        autoNumber
        actors={[
          { id: "scheduler", label: "Scheduler" },
          { id: "api", label: "Control API", focal: true },
          { id: "worker", label: "Worker" },
          { id: "db", label: "Database" },
        ]}
        messages={[
          { from: "scheduler", to: "api", label: "创建抓取任务", kind: "sync" },
          { from: "worker", to: "api", label: "POST /api/worker/jobs/claim (HMAC)", kind: "sync", focal: true },
          { from: "api", to: "api", label: "校验签名与租约", kind: "sync" },
          { from: "worker", to: "db", label: "抓取 table1(35系列) + table69(155对象)", kind: "sync" },
          { from: "db", to: "worker", label: "返回 190 条聚合结果", kind: "reply" },
          { from: "api", to: "scheduler", label: "200 OK", kind: "reply" },
        ]}
      />,
    );

    const svg = container.querySelector("svg") as SVGSVGElement;
    expect(svg).toBeTruthy();

    const report = verifyDiagramSvg(svg);
    expect(report.errors).toEqual([]);
    expect(report.ok).toBe(true);

    // Lifelines determine each actor column center x
    const lifelines = Array.from(svg.querySelectorAll("line")).map((el) => ({
      x: Number(el.getAttribute("x1")),
      y1: Number(el.getAttribute("y1")),
      y2: Number(el.getAttribute("y2")),
    }));
    expect(lifelines).toHaveLength(4);

    // Dynamic colW must expand beyond the old 180px default to accommodate long labels
    const colW = lifelines[1]!.x - lifelines[0]!.x;
    expect(colW).toBeGreaterThan(240);

    // Collect activation bars (width === 8)
    const activationBars = Array.from(svg.querySelectorAll("rect"))
      .filter((r) => Number(r.getAttribute("width")) === 8)
      .map((r) => ({
        x: Number(r.getAttribute("x")),
        y: Number(r.getAttribute("y")),
        width: Number(r.getAttribute("width")),
        height: Number(r.getAttribute("height")),
        cx: Number(r.getAttribute("x")) + 4,
      }));
    expect(activationBars.length).toBeGreaterThanOrEqual(3);

    const isBarAt = (cx: number, y: number) =>
      activationBars.find(
        (b) => Math.abs(b.cx - cx) < 0.5 && y >= b.y && y <= b.y + b.height,
      );

    // Check every message arrow path and its label pill rect
    const messagePaths = Array.from(svg.querySelectorAll("path[marker-end]"));
    expect(messagePaths).toHaveLength(6);

    for (const pathEl of messagePaths) {
      const pts = parseSimpleLinePath(pathEl.getAttribute("d") ?? "");
      expect(pts.length).toBeGreaterThanOrEqual(2);
      const [startX, startY] = pts[0]!;
      const [endX, endY] = pts[pts.length - 1]!;

      // Neither start nor end point may fall inside any activation bar [bar.x, bar.x + 8]
      for (const bar of activationBars) {
        if (startY >= bar.y && startY <= bar.y + bar.height) {
          expect(startX <= bar.x - 1 || startX >= bar.x + bar.width + 1).toBe(true);
        }
        if (endY >= bar.y && endY <= bar.y + bar.height) {
          expect(endX <= bar.x - 1 || endX >= bar.x + bar.width + 1).toBe(true);
        }
      }

      // Check label pill rect inside the same <g> does not overlap any activation bar
      const group = pathEl.parentElement!;
      const pill = group.querySelector("rect");
      expect(pill).toBeTruthy();
      const px = Number(pill!.getAttribute("x"));
      const py = Number(pill!.getAttribute("y"));
      const pw = Number(pill!.getAttribute("width"));
      const ph = Number(pill!.getAttribute("height"));

      for (const bar of activationBars) {
        const horizOverlap = Math.min(px + pw, bar.x + bar.width) - Math.max(px, bar.x);
        const vertOverlap = Math.min(py + ph, bar.y + bar.height) - Math.max(py, bar.y);
        expect(horizOverlap > 0 && vertOverlap > 0).toBe(false);
      }
    }

    // Verify self-call (message #3, index 2) starts & returns outside the activation bar right edge (cx + 4)
    const selfCallPts = parseSimpleLinePath(messagePaths[2]!.getAttribute("d") ?? "");
    expect(selfCallPts).toHaveLength(4);
    const apiCx = lifelines[1]!.x;
    expect(isBarAt(apiCx, selfCallPts[0]![1])).toBeTruthy();
    expect(selfCallPts[0]![0]).toBeGreaterThanOrEqual(apiCx + 5);
    expect(selfCallPts[3]![0]).toBeGreaterThanOrEqual(apiCx + 5);

    // Verify initial outgoing arrow from non-active scheduler starts at lifeline center
    const firstMsgPts = parseSimpleLinePath(messagePaths[0]!.getAttribute("d") ?? "");
    expect(firstMsgPts[0]![0]).toBe(lifelines[0]!.x);
    expect(firstMsgPts[1]![0]).toBeLessThanOrEqual(apiCx - 5);
  });

  it("wraps extra-long message labels to at most 2 lines and keeps pills inside safe bounds", () => {
    const longLabel =
      "批量同步 table1(35系列) + table69(155对象) 并写入审计快照与下游聚合指标表";
    const { container } = render(
      <SequenceDiagram
        title="Ultra-Long Sequence Label"
        autoNumber
        actors={[
          { id: "a", label: "Worker" },
          { id: "b", label: "Storage" },
        ]}
        messages={[
          { from: "a", to: "b", label: longLabel, kind: "sync" },
          { from: "b", to: "b", label: "落盘校验并刷新二级缓存索引与分区元数据统计", kind: "sync" },
        ]}
      />,
    );

    const svg = container.querySelector("svg") as SVGSVGElement;
    const report = verifyDiagramSvg(svg);
    expect(report.errors).toEqual([]);
    expect(report.ok).toBe(true);

    const lifelines = Array.from(svg.querySelectorAll("line")).map((el) =>
      Number(el.getAttribute("x1")),
    );
    const [xA, xB] = lifelines as [number, number];

    const messagePaths = Array.from(svg.querySelectorAll("path[marker-end]"));
    expect(messagePaths).toHaveLength(2);

    // Message 1 should wrap to 2 text lines and stay strictly between [xA + 4, xB - 4]
    const msg1Group = messagePaths[0]!.parentElement!;
    const msg1Texts = Array.from(msg1Group.querySelectorAll("text"));
    expect(msg1Texts.length).toBe(2);

    const msg1Pill = msg1Group.querySelector("rect")!;
    const px = Number(msg1Pill.getAttribute("x"));
    const pw = Number(msg1Pill.getAttribute("width"));
    expect(px).toBeGreaterThanOrEqual(xA + 10);
    expect(px + pw).toBeLessThanOrEqual(xB - 10);

    // Self-call on last actor should fit inside viewBox width
    const vb = (svg.getAttribute("viewBox") ?? "").split(/\s+/).map(Number);
    const msg2Pill = messagePaths[1]!.parentElement!.querySelector("rect")!;
    expect(Number(msg2Pill.getAttribute("x")) + Number(msg2Pill.getAttribute("width"))).toBeLessThanOrEqual(
      vb[2]!,
    );
  });
});

describe("StepsDiagram visual-width detail wrapping (#487)", () => {
  it("wraps 20-character CJK detail text using estimateTextWidth so no line overflows card bounds", () => {
    const cjkDetail = "配置环境变量并验证数据库连接是否正常完成";
    expect(cjkDetail.length).toBe(20); // previously <= 26 failed to wrap

    const { container } = render(
      <StepsDiagram
        title="部署步骤"
        steps={[
          { id: "1", title: "环境检查", detail: cjkDetail, focal: true },
          { id: "2", title: "English Wrap", detail: "Define audience & core question clearly" },
          {
            id: "3",
            title: "超长说明",
            detail: "完整校验上游数据源字段映射、幂等键约束、失败重试策略、告警通知通道以及归档清理任务是否全部生效",
          },
        ]}
      />,
    );

    const svg = container.querySelector("svg") as SVGSVGElement;
    const report = verifyDiagramSvg(svg);
    expect(report.errors).toEqual([]);
    expect(report.ok).toBe(true);

    const cardInnerMaxW = 204 - 28; // 176px
    const detailTexts = Array.from(svg.querySelectorAll('text[font-size="10"]')).filter(
      (el) => !/^\d{2,}$/.test((el.textContent ?? "").trim()),
    );

    // Step 1 (20 CJK chars = 200px > 176px) must wrap into 2 lines
    const step1Lines = detailTexts.filter((el) => Number(el.getAttribute("x")) === 32 + 14);
    expect(step1Lines.length).toBe(2);

    // Every wrapped detail line across all cards must stay within cardInnerMaxW
    for (const t of detailTexts) {
      const content = t.textContent ?? "";
      expect(estimateTextWidth(content, 10, "sans")).toBeLessThanOrEqual(cardInnerMaxW + 0.01);
    }

    // Step 3 (very long) should cap at 3 lines and end with ellipsis
    const step3X = 32 + 2 * (204 + 32) + 14;
    const step3Lines = detailTexts.filter((el) => Number(el.getAttribute("x")) === step3X);
    expect(step3Lines.length).toBe(3);
    expect(step3Lines[2]!.textContent?.endsWith("…")).toBe(true);
  });
});
