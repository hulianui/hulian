import { describe, it, expect, vi, beforeEach, afterEach, afterAll } from "vitest";
import { render, fireEvent, act } from "@testing-library/react";

// recharts 的 RTK store 用 autoBatch "raf"：每次 dispatch 起一个 rAF + 100ms 兜底 setTimeout。
// 文件跑完 jsdom 环境先拆、那颗 Node 计时器却还活着 → 回调里的 cancelAnimationFrame 已随 window 消失，
// 报成「Unhandled Error: cancelAnimationFrame is not defined」把整个 test job 判红（CI 拥挤时 rAF
// 来不及先跑就会撞上）。收尾等它过期，让它在 window 还在时安静落地。
afterAll(() => new Promise<void>((r) => setTimeout(r, 120)));

// jsdom: ResponsiveContainer 测量为 0 → 子图不出。mock 成克隆 child 注入固定尺寸，使 recharts 渲 SVG。
vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  const { cloneElement } = await import("react");
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: any }) =>
      cloneElement(children, { width: 600, height: 300 }),
  };
});

import {
  AreaChart,
  BarChart,
  ComposedChart,
  LineChart,
  PieChart,
  RadarChart,
  RadialChart,
  categoryAxisWidth,
} from "./chart";
import { chartColor } from "./chart-theme";

const data = [
  { month: "1月", revenue: 30, orders: 120 },
  { month: "2月", revenue: 45, orders: 200 },
  { month: "3月", revenue: 28, orders: 160 },
];
const series = [
  { key: "revenue", label: "营收" },
  { key: "orders", label: "订单" },
];
const flat = [
  { name: "搜索", value: 420 },
  { name: "直接", value: 280 },
];

describe("chartColor", () => {
  it("索引映射 chart token，越界回绕", () => {
    expect(chartColor(0)).toBe("var(--color-chart-1)");
    expect(chartColor(1)).toBe("var(--color-chart-2)");
    expect(chartColor(5)).toBe("var(--color-chart-6)");
    // 6 色板越界回绕：index 6 → chart-1
    expect(chartColor(6)).toBe("var(--color-chart-1)");
  });
});

describe("AreaChart", () => {
  it("多序列渲染不抛 + 产出 svg", () => {
    const { container } = render(<AreaChart data={data} series={series} xKey="month" />);
    expect(container.querySelector("svg")).toBeTruthy();
  });
});

describe("BarChart", () => {
  it("多序列渲染不抛 + 产出 svg", () => {
    const { container } = render(<BarChart data={data} series={series} xKey="month" />);
    expect(container.querySelector("svg")).toBeTruthy();
  });
  it("堆叠 + 横向不抛", () => {
    const { container } = render(
      <BarChart data={data} series={series} xKey="month" stacked horizontal />,
    );
    expect(container.querySelector("svg")).toBeTruthy();
  });
  it("horizontal + CJK 类目（issue #6 复现数据）渲染不抛", () => {
    const stages = [
      { stage: "音频解码", p50: 105 },
      { stage: "ASR识别", p50: 620 },
      { stage: "LLM首句", p50: 890 },
      { stage: "TTS首音", p50: 760 },
    ];
    const { container } = render(
      <BarChart data={stages} series={[{ key: "p50" }]} xKey="stage" horizontal />,
    );
    expect(container.querySelector("svg")).toBeTruthy();
  });
  it("getBarColor 逐柱着色走 resolveTone，返回 undefined 时回落序列色（#423）", () => {
    vi.useFakeTimers();
    try {
      const rows = [
        { field: "手机号", nullRate: 62 },
        { field: "生日", nullRate: 30 },
        { field: "姓名", nullRate: 5 },
      ];
      const { container } = render(
        <BarChart
          data={rows}
          series={[{ key: "nullRate", label: "空值率", color: "primary" }]}
          xKey="field"
          getBarColor={(d) => (d.nullRate > 50 ? "danger" : d.nullRate > 20 ? "warning" : undefined)}
        />,
      );
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      const paths = [...container.querySelectorAll(".recharts-bar-rectangle path")];
      expect(paths.length).toBe(3);
      expect(paths[0].getAttribute("fill")).toBe("var(--color-danger)");
      expect(paths[1].getAttribute("fill")).toBe("var(--color-warning)");
      expect(paths[2].getAttribute("fill")).toBe("var(--color-primary)");
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("categoryAxisWidth（horizontal 类目轴自适应宽）", () => {
  it("短标签维持下限 48", () => {
    expect(categoryAxisWidth(["一", "二"])).toBe(48);
    expect(categoryAxisWidth([])).toBe(48);
  });
  it("4 个 CJK 字（issue #6 场景）> 48，不再截断", () => {
    // 音频解码 = 4×12 + 16 = 64
    expect(categoryAxisWidth(["音频解码", "ASR识别", "TTS首音"])).toBe(64);
  });
  it("CJK 按全角、ASCII 按 0.62 半角估宽", () => {
    // "ASR识别" = 3×12×0.62 + 2×12 = 46.32 → 与纯 4 字全角比更窄
    expect(categoryAxisWidth(["ASR识别"])).toBe(Math.ceil(3 * 12 * 0.62 + 2 * 12) + 16);
  });
  it("超长标签夹在上限 160", () => {
    expect(categoryAxisWidth(["这是一个非常非常非常长的类目标签超过上限"])).toBe(160);
  });
  it("显式 override 直接生效（逃生舱）", () => {
    expect(categoryAxisWidth(["音频解码"], 90)).toBe(90);
  });
  it("null/undefined 标签按空串处理", () => {
    expect(categoryAxisWidth([null, undefined])).toBe(48);
  });
});

describe("LineChart", () => {
  it("多序列渲染不抛 + 产出 svg", () => {
    const { container } = render(<LineChart data={data} series={series} xKey="month" />);
    expect(container.querySelector("svg")).toBeTruthy();
  });
});

describe("PieChart", () => {
  it("饼图/环形渲染不抛 + 产出 svg", () => {
    const { container } = render(<PieChart data={flat} donut />);
    expect(container.querySelector("svg")).toBeTruthy();
  });

  it("支持自定义 innerRadius / outerRadius / startAngle / endAngle / paddingAngle / strokeWidth（#442）", () => {
    vi.useFakeTimers();
    try {
      const progress = [
        { name: "采用率", value: 75, color: "primary" },
        { name: "剩余", value: 25, color: "muted" },
      ];
      // 1) 默认 donut：保持原描边（strokeWidth=2）与 3 点钟逆时针起点
      const defaultView = render(<PieChart data={progress} donut legend={false} />);
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      const defaultSectors = [...defaultView.container.querySelectorAll(".recharts-sector")];
      expect(defaultSectors).toHaveLength(2);
      expect(defaultSectors[0].getAttribute("stroke")).toBe("var(--color-surface)");
      expect(defaultSectors[0].getAttribute("stroke-width")).toBe("2");
      defaultView.unmount();

      // 2) 12 点钟顺时针细环 + 零缝隙 + 零描边
      const customView = render(
        <PieChart
          data={progress}
          donut
          legend={false}
          innerRadius="75%"
          outerRadius="90%"
          startAngle={90}
          endAngle={-270}
          paddingAngle={0}
          strokeWidth={0}
        />,
      );
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      const sectors = [...customView.container.querySelectorAll(".recharts-sector")];
      expect(sectors).toHaveLength(2);
      expect(sectors[0].getAttribute("stroke")).toBe("none");
      expect(sectors[0].getAttribute("stroke-width")).toBe("0");

      // 容器 mock 为 600×300，RePieChart 默认 margin=5，故 cx=300, cy=150, maxR=145：
      // outerRadius="90%" -> 130.5, innerRadius="75%" -> 108.75；
      // startAngle=90 对应 12 点钟 (300, 150 - 130.5 = 19.5)，endAngle=-270 顺时针绘制。
      const d0 = (sectors[0].getAttribute("d") ?? "").replace(/\s+/g, " ");
      const d1 = (sectors[1].getAttribute("d") ?? "").replace(/\s+/g, " ");
      const startMatch = d0.match(/^M\s*([-\d.]+),([-\d.]+)/);
      expect(startMatch).toBeTruthy();
      expect(Number(startMatch![1])).toBeCloseTo(300, 0);
      expect(Number(startMatch![2])).toBeCloseTo(19.5, 0);
      // 外弧半径 130.5、内弧半径 108.75，75% 顺时针（large-arc=1, sweep=1）到 9 点钟 (169.5, 150)
      expect(d0).toContain("A 130.5,130.5,0, 1,1, 169.5,150");
      expect(d0).toContain("A 108.75,108.75,0, 1,0,");
      // paddingAngle=0 无缝隙：第二段起点紧贴第一段终点 (169.5, 150)
      expect(d1).toMatch(/^M\s*169\.5,150\b/);
      customView.unmount();

      // 3) 显式 innerRadius={0} 与 paddingAngle={0} 不被 donut={true} 的默认值覆盖
      const overrideZeroView = render(
        <PieChart data={progress} donut legend={false} innerRadius={0} paddingAngle={0} />,
      );
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      const zeroSectors = [...overrideZeroView.container.querySelectorAll(".recharts-sector")];
      // innerRadius=0 时只有外弧，扇区收口回圆心 L 300,150（没有内圆弧）
      expect(zeroSectors[0].getAttribute("d")).toContain("L 300,150");
      overrideZeroView.unmount();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("RadarChart", () => {
  it("渲染不抛 + 产出 svg", () => {
    const { container } = render(<RadarChart data={data} series={series} xKey="month" />);
    expect(container.querySelector("svg")).toBeTruthy();
  });

  // hulianui/hulian#86：半径轴刻度沿一条水平半径排列，正好穿过数据区，序列一多就压在
  // 多边形上；而它此前无条件渲染，className 够不到，消费方关不掉。
  it("默认渲染半径轴刻度（不动存量版式）", () => {
    const { container } = render(<RadarChart data={data} series={series} xKey="month" />);
    expect(container.querySelector(".recharts-polar-radius-axis")).toBeTruthy();
  });

  it("radiusAxis={false} 关掉刻度，环线与角轴名照留", () => {
    const { container } = render(
      <RadarChart data={data} series={series} xKey="month" radiusAxis={false} />,
    );
    expect(container.querySelector(".recharts-polar-radius-axis")).toBeNull();
    // 关的只是半径轴：网格环线与角轴（维度名）都还在，否则雷达盘就没了
    expect(container.querySelector(".recharts-polar-grid")).toBeTruthy();
    expect(container.querySelector(".recharts-polar-angle-axis")).toBeTruthy();
  });
});

describe("RadialChart", () => {
  it("渲染不抛 + 产出 svg", () => {
    const { container } = render(<RadialChart data={flat} />);
    expect(container.querySelector("svg")).toBeTruthy();
  });
});

// hulianui/hulian#73：多序列图不给图例，读者无从知道哪条线是哪条序列。
describe("Chart legend", () => {
  it("默认不出图例（兼容既有版式）", () => {
    const { queryByText } = render(<AreaChart data={data} series={series} xKey="month" />);
    expect(queryByText("营收")).toBeNull();
  });

  it("legend 开启后逐序列出 label", () => {
    const { getByText } = render(<AreaChart data={data} series={series} xKey="month" legend />);
    expect(getByText("营收")).toBeTruthy();
    expect(getByText("订单")).toBeTruthy();
  });

  it("色点与序列色同源：缺省按 index 走 chart-N", () => {
    const { container } = render(<LineChart data={data} series={series} xKey="month" legend />);
    const dots = [...container.querySelectorAll("[aria-hidden].rounded-full")] as HTMLElement[];
    expect(dots[0].style.backgroundColor).toBe(chartColor(0));
    expect(dots[1].style.backgroundColor).toBe(chartColor(1));
  });

  it("序列显式 color 覆盖色点", () => {
    const { container } = render(
      <BarChart data={data} series={[{ key: "revenue", label: "营收", color: "success" }]} xKey="month" legend />,
    );
    const dot = container.querySelector("[aria-hidden].rounded-full") as HTMLElement;
    expect(dot.style.backgroundColor).toBe("var(--color-success)");
  });

  it("无 label 的序列回落到 key", () => {
    const { getByText } = render(
      <LineChart data={data} series={[{ key: "revenue" }]} xKey="month" legend />,
    );
    expect(getByText("revenue")).toBeTruthy();
  });

  it("legend=\"top\" 排在画布之前，\"bottom\" 排在之后", () => {
    const top = render(<AreaChart data={data} series={series} xKey="month" legend="top" />).container
      .firstElementChild!;
    expect(top.firstElementChild!.textContent).toContain("营收");
    const bottom = render(<AreaChart data={data} series={series} xKey="month" legend="bottom" />)
      .container.firstElementChild!;
    expect(bottom.lastElementChild!.textContent).toContain("营收");
  });

  it("height 仍是组件总高：开图例时画布变矮，而不是把总高撑高", () => {
    const withLegend = render(<AreaChart data={data} series={series} xKey="month" height={300} legend />)
      .container.firstElementChild as HTMLElement;
    expect(withLegend.style.height).toBe("300px");
    const canvas = withLegend.querySelector("div[style*='height']") as HTMLElement;
    expect(parseInt(canvas.style.height, 10)).toBeLessThan(300);
  });

  it("三个直角坐标图都吃 legend", () => {
    for (const Chart of [AreaChart, BarChart, LineChart]) {
      const { getByText, unmount } = render(
        <Chart data={data} series={series} xKey="month" legend />,
      );
      expect(getByText("营收")).toBeTruthy();
      unmount();
    }
  });
});

// hulianui/hulian#80：极坐标三件的 <Legend> 写死，消费方关不掉也挪不动 ——
// 28 序列时图例铺满 5 行吃掉过半画布，签名还与笛卡尔三件不对称。
describe("Chart legend · 极坐标三件", () => {
  // 自绘图例的色点（Dot）是唯一标识：recharts 自带图例走 .recharts-default-legend，不长这样
  const legendDots = (c: HTMLElement) =>
    [...c.querySelectorAll("[aria-hidden].rounded-full")] as HTMLElement[];

  it("默认带图例：既有调用零改动（Radar/Pie/Radial 三件）", () => {
    const radar = render(<RadarChart data={data} series={series} xKey="month" />).container;
    expect(radar.textContent).toContain("营收");
    expect(legendDots(radar)).toHaveLength(2);

    for (const Chart of [PieChart, RadialChart]) {
      const { container, unmount } = render(<Chart data={flat} />);
      expect(container.textContent).toContain("搜索");
      expect(legendDots(container)).toHaveLength(2);
      unmount();
    }
  });

  it("legend={false} 关掉自带图例（三件都有出口）", () => {
    const radar = render(
      <RadarChart data={data} series={series} xKey="month" legend={false} />,
    ).container;
    expect(radar.textContent).not.toContain("营收");
    expect(legendDots(radar)).toHaveLength(0);

    for (const Chart of [PieChart, RadialChart]) {
      const { container, unmount } = render(<Chart data={flat} legend={false} />);
      expect(legendDots(container)).toHaveLength(0);
      unmount();
    }
  });

  it("legend={false} 时画布吃满 height（不再为图例让出一行）", () => {
    const off = render(<RadarChart data={data} series={series} xKey="month" height={320} legend={false} />)
      .container.firstElementChild as HTMLElement;
    expect(off.style.height).toBe("320px");
    expect(parseInt((off.querySelector("div[style*='height']") as HTMLElement).style.height, 10)).toBe(320);

    const on = render(<RadarChart data={data} series={series} xKey="month" height={320} />).container
      .firstElementChild as HTMLElement;
    expect(parseInt((on.querySelector("div[style*='height']") as HTMLElement).style.height, 10)).toBeLessThan(320);
  });

  it('legend="top" 把图例排到画布之前（与笛卡尔三件同一套语义）', () => {
    const top = render(<PieChart data={flat} legend="top" />).container.firstElementChild!;
    expect(top.firstElementChild!.textContent).toContain("搜索");
    const bottom = render(<PieChart data={flat} legend="bottom" />).container.firstElementChild!;
    expect(bottom.lastElementChild!.textContent).toContain("搜索");
  });

  it("扁平数据类的图例色点与扇区同源：缺省按 index 走 chart-N，显式 color 覆盖", () => {
    const { container } = render(
      <PieChart data={[{ name: "搜索", value: 1 }, { name: "直接", value: 2, color: "success" }]} />,
    );
    const dots = legendDots(container);
    expect(dots[0].style.backgroundColor).toBe(chartColor(0));
    expect(dots[1].style.backgroundColor).toBe("var(--color-success)");
  });

  it("legendScroll：图例恒为单行 + 横向滚动，序列再多也不换行挤画布", () => {
    const many = Array.from({ length: 28 }, (_, i) => ({ key: `s${i}`, label: `20${String(i).padStart(2, "0")}` }));
    const { container } = render(
      <RadarChart data={data} series={many} xKey="month" height={320} legendScroll />,
    );
    const row = container.querySelector("[class*='overflow-x-auto']") as HTMLElement;
    expect(row).toBeTruthy();
    expect(row.className).toContain("flex-nowrap");
    expect(row.className).not.toContain("flex-wrap");
    expect(legendDots(container)).toHaveLength(28);
  });

  it("legendScroll 对笛卡尔三件同样生效（签名对称）", () => {
    const { container } = render(
      <AreaChart data={data} series={series} xKey="month" legend legendScroll />,
    );
    expect(container.querySelector("[class*='overflow-x-auto']")).toBeTruthy();
  });

  it("不开 legendScroll 时保持换行居中（既有版式不变）", () => {
    const { container } = render(<AreaChart data={data} series={series} xKey="month" legend />);
    expect(container.querySelector("[class*='overflow-x-auto']")).toBeNull();
    expect(container.innerHTML).toContain("flex-wrap");
  });
});


// #274 双 Y 轴组合图与参考线。
describe("ComposedChart · 双 Y 轴 + 混合图种", () => {
  const mixed = [
    { key: "revenue", label: "销售额", type: "bar" as const },
    { key: "orders", label: "订单数", type: "line" as const, axis: "right" as const },
  ];

  it("左右两根值轴都建出来（有右序列时右轴显示）", () => {
    const { container } = render(<ComposedChart data={data} series={mixed} xKey="month" />);
    // recharts 的轴容器带 recharts-yAxis 类名，左右各一条
    expect(container.querySelectorAll(".recharts-yAxis").length).toBe(2);
  });

  it("柱与线同时画出来（各自吃一根轴）", () => {
    const { container } = render(<ComposedChart data={data} series={mixed} xKey="month" />);
    expect(container.querySelector(".recharts-bar")).toBeTruthy();
    expect(container.querySelector(".recharts-line")).toBeTruthy();
  });

  it("没有右序列时右轴 hide（不留一条空轴线占位）", () => {
    const { container } = render(
      <ComposedChart data={data} series={[{ key: "revenue", type: "bar" }]} xKey="month" />,
    );
    // hide 的轴 recharts 不渲染刻度组
    expect(container.querySelectorAll(".recharts-yAxis").length).toBe(1);
  });

  it("series.type 缺省为柱", () => {
    const { container } = render(
      <ComposedChart data={data} series={[{ key: "revenue" }]} xKey="month" />,
    );
    expect(container.querySelector(".recharts-bar")).toBeTruthy();
  });

  it("referenceLines 画出参考线并带标签", () => {
    const { container } = render(
      <ComposedChart
        data={data}
        series={mixed}
        xKey="month"
        referenceLines={[{ y: 80, label: "80%", axis: "right" }]}
      />,
    );
    expect(container.querySelector(".recharts-reference-line")).toBeTruthy();
    expect(container.textContent).toContain("80%");
  });
});

describe("referenceLines 在笛卡尔三件上同样可用（#274）", () => {
  it.each([
    ["AreaChart", AreaChart],
    ["BarChart", BarChart],
    ["LineChart", LineChart],
  ])("%s 支持参考线", (_name, Comp: any) => {
    const { container } = render(
      <Comp data={data} series={series} xKey="month" referenceLines={[{ y: 40, label: "均值" }]} />,
    );
    expect(container.querySelector(".recharts-reference-line")).toBeTruthy();
    expect(container.textContent).toContain("均值");
  });

  it("不传时一条都不画（既有调用零改动）", () => {
    const { container } = render(<AreaChart data={data} series={series} xKey="month" />);
    expect(container.querySelector(".recharts-reference-line")).toBeNull();
  });
});

// #282 值轴 domain：百分比轴锁满量程。复刻 issue 的帕累托现场 —— TOP N 截断后累计占比只到 82，
// auto domain 下 95 参考线越界被 recharts 静默丢弃（只画出 80 那条）。
describe("值轴 domain（#282）", () => {
  // 右轴序列 max=40：auto domain 的 nice ticks 到 40 就停（不像 82 会被圆整到 100），
  // 80/95 参考线在 auto 下必然越界 —— 基线与锁定的对比是确定的，不押 recharts 的圆整口味。
  const pareto = [
    { name: "A", amount: 40, cum: 12 },
    { name: "B", amount: 18, cum: 28 },
    { name: "C", amount: 10, cum: 40 },
  ];
  const paretoSeries = [
    { key: "amount", label: "销售额" },
    { key: "cum", label: "累计占比", type: "line" as const, axis: "right" as const },
  ];
  const refs = [
    { y: 80, label: "80%", axis: "right" as const },
    { y: 95, label: "95%", axis: "right" as const },
  ];

  it("不锁 domain（现状基线）：越界参考线被 recharts 静默丢弃", () => {
    const { container } = render(
      <ComposedChart data={pareto} series={paretoSeries} xKey="name" referenceLines={refs} />,
    );
    expect(container.querySelectorAll(".recharts-reference-line").length).toBe(0);
    expect(container.textContent).not.toContain("95%");
  });

  it("rightAxisDomain=[0,100]：两条参考线都画，右轴顶格是 100", () => {
    const { container } = render(
      <ComposedChart
        data={pareto}
        series={paretoSeries}
        xKey="name"
        referenceLines={refs}
        rightAxisDomain={[0, 100]}
      />,
    );
    expect(container.querySelectorAll(".recharts-reference-line").length).toBe(2);
    expect(container.textContent).toContain("95%");
    // 左轴序列 max=40（刻度到不了三位数），全文出现 100 只能来自锁定后的右轴顶格刻度
    expect(container.textContent).toContain("100");
  });

  it("单轴图 yAxisDomain：锁 [0,250] 后刻度到顶", () => {
    const { container } = render(
      <LineChart data={data} series={series} xKey="month" yAxisDomain={[0, 250]} />,
    );
    expect(container.textContent).toContain("250");
  });
});

// #275 数据点点击。笛卡尔走图表根的活跃类目，Pie/Radial 走扇区级 onClick。
describe("onPointClick · 扁平图种的扇区点击（#275）", () => {
  // 扇区是**入场动画驱动**的：首帧 recharts 只渲染一个空的 layer，要等动画跑起来才有 path。
  // 早先这里用 waitFor + 真实时钟等它，本机 1.5–3s 能过，CI 上卡在 4s 超时红了两条 ——
  // 动画推进快慢跟机器走，任何等待阈值都是在赌。改用假时钟把 rAF/定时器推到动画结束：
  // 与机器无关，且本机从 3s 降到毫秒级。
  const settleAnimation = () => {
    act(() => {
      vi.advanceTimersByTime(2000);
    });
  };

  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("PieChart 点某片 → 回传该数据点与下标", () => {
    const onPointClick = vi.fn();
    const { container } = render(<PieChart data={flat} onPointClick={onPointClick} />);
    settleAnimation();
    const sectors = container.querySelectorAll(".recharts-sector");
    expect(sectors.length).toBe(2);
    fireEvent.click(sectors[1]);
    expect(onPointClick).toHaveBeenCalledWith({ datum: flat[1], index: 1 });
  });

  it("不传 onPointClick 时不给指针手型（免得看着能点其实不能）", () => {
    const { container } = render(<PieChart data={flat} />);
    expect(container.querySelector(".recharts-pie")!.getAttribute("class")).not.toContain("cursor-pointer");
  });

  // #281 回归：recharts 3.x 的 activeTooltipIndex 是字符串（"1" 而不是 1），
  // 旧的 typeof !== "number" 判据把笛卡尔图的点击全拦掉。#275 只测了扇区级路径，
  // 这里补上「真实 hover → click」走 recharts 状态机的那条。
  it("BarChart（笛卡尔路径）hover 亮 tooltip 后点击 → 回传该数据点与下标", () => {
    const onPointClick = vi.fn();
    const { container } = render(
      <BarChart data={data} series={series} xKey="month" onPointClick={onPointClick} />,
    );
    settleAnimation();
    const surface = container.querySelector(".recharts-wrapper")!;
    // jsdom 的 getBoundingClientRect 全 0，recharts 会把任何坐标判成「不在图内」——
    // 桩出与 ResponsiveContainer mock 同尺寸的矩形，hover 坐标才落得进类目带。
    const rectSpy = vi
      .spyOn(Element.prototype, "getBoundingClientRect")
      .mockReturnValue({
        x: 0, y: 0, width: 600, height: 300, top: 0, left: 0, right: 600, bottom: 300,
        toJSON: () => ({}),
      } as DOMRect);
    // 600px 宽 3 个类目：x=300 落在第 2 个类目带（index 1）。
    // recharts 对 mousemove 有节流，假时钟下要手动推一拍状态才落盘。
    fireEvent.mouseMove(surface, { clientX: 300, clientY: 150 });
    settleAnimation();
    fireEvent.click(surface, { clientX: 300, clientY: 150 });
    rectSpy.mockRestore();
    expect(onPointClick).toHaveBeenCalledTimes(1);
    expect(onPointClick).toHaveBeenCalledWith({ datum: data[1], index: 1, seriesKey: undefined });
  });

  it("点在画布上但没有活跃类目（无 hover）→ 不回调", () => {
    const onPointClick = vi.fn();
    const { container } = render(
      <LineChart data={data} series={series} xKey="month" onPointClick={onPointClick} />,
    );
    settleAnimation();
    fireEvent.click(container.querySelector(".recharts-wrapper")!);
    expect(onPointClick).not.toHaveBeenCalled();
  });

  it("RadialChart 同款签名", () => {
    const onPointClick = vi.fn();
    const { container } = render(<RadialChart data={flat} onPointClick={onPointClick} />);
    settleAnimation();
    // 径向图的背景环也是 recharts-sector，取数据环那一组（radial-bar-sectors 下的）
    const bars = container.querySelectorAll(".recharts-radial-bar-sectors .recharts-sector");
    expect(bars.length).toBeGreaterThan(0);
    fireEvent.click(bars[0]);
    expect(onPointClick).toHaveBeenCalledWith({ datum: flat[0], index: 0 });
  });
});

describe("BarChart 数据标签、网格/值轴显隐与柱体圆角（#473）", () => {
  const settleAnimation = () => {
    act(() => {
      vi.advanceTimersByTime(2000);
    });
  };

  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const ranks = [
    { name: "格式类", value: 95 },
    { name: "事实类", value: 80 },
    { name: "责任类", value: 0 },
  ];

  it("默认渲染网格与值轴且不渲染数据标签；showGrid=false 与 showValueAxis=false 可分别关闭", () => {
    const defaultView = render(
      <BarChart data={ranks} xKey="name" series={[{ key: "value" }]} horizontal yAxisDomain={[0, 100]} />,
    );
    settleAnimation();
    expect(defaultView.container.querySelector(".recharts-cartesian-grid")).not.toBeNull();
    expect(defaultView.container.querySelector(".recharts-xAxis")).not.toBeNull();
    expect(defaultView.container.querySelector(".recharts-label-list")).toBeNull();
    defaultView.unmount();

    const cleanView = render(
      <BarChart
        data={ranks}
        xKey="name"
        series={[{ key: "value" }]}
        horizontal
        yAxisDomain={[0, 100]}
        showGrid={false}
        showValueAxis={false}
      />,
    );
    settleAnimation();
    expect(cleanView.container.querySelector(".recharts-cartesian-grid")).toBeNull();
    expect(cleanView.container.querySelector(".recharts-xAxis")).toBeNull();
    // 类目轴（YAxis）仍保留
    expect(cleanView.container.querySelector(".recharts-yAxis")).not.toBeNull();
    expect(cleanView.container.textContent).toContain("格式类");
  });

  it("纵向模式 showValueAxis=false 隐藏 YAxis 但保留类目 XAxis", () => {
    const { container } = render(
      <BarChart
        data={ranks}
        xKey="name"
        series={[{ key: "value" }]}
        showValueAxis={false}
        showGrid={false}
      />,
    );
    settleAnimation();
    expect(container.querySelector(".recharts-yAxis")).toBeNull();
    expect(container.querySelector(".recharts-xAxis")).not.toBeNull();
  });

  it("showDataLabels + dataLabelFormatter 渲染标签并回传 (value, datum, index)，堆叠时传递单段原值", () => {
    const formatter = vi.fn(
      (value: number, datum: { name: string; value: number }, index: number) =>
        `${index}:${datum.name}=${value}%`,
    );
    const { container } = render(
      <BarChart
        data={ranks}
        xKey="name"
        series={[{ key: "value" }]}
        horizontal
        yAxisDomain={[0, 100]}
        showDataLabels
        dataLabelFormatter={formatter}
      />,
    );
    settleAnimation();
    expect(container.querySelector(".recharts-label-list")).not.toBeNull();
    expect(container.textContent).toContain("0:格式类=95%");
    expect(container.textContent).toContain("1:事实类=80%");
    expect(container.textContent).toContain("2:责任类=0%");
    expect(formatter).toHaveBeenCalledWith(95, ranks[0], 0);
    expect(formatter).toHaveBeenCalledWith(0, ranks[2], 2);
  });

  it("堆叠柱图开启 showDataLabels 时传给 dataLabelFormatter 的是单段原值而非累计值", () => {
    const stackedData = [{ name: "Q1", base: 40, delta: 25 }];
    const formatter = vi.fn((value: number) => `${value}`);
    const { container } = render(
      <BarChart
        data={stackedData}
        xKey="name"
        series={[
          { key: "base", color: "transparent" },
          { key: "delta", color: "primary" },
        ]}
        stacked
        showDataLabels
        dataLabelFormatter={formatter}
      />,
    );
    settleAnimation();
    expect(formatter).toHaveBeenCalledWith(40, stackedData[0], 0);
    expect(formatter).toHaveBeenCalledWith(25, stackedData[0], 0);
    expect(container.textContent).toContain("25");
  });

  it("barRadius=0 渲染直角柱体（SVG path 不含圆弧 A 命令），默认仍带圆角", () => {
    const rounded = render(
      <BarChart data={ranks} xKey="name" series={[{ key: "value" }]} horizontal />,
    );
    settleAnimation();
    const roundedPath = rounded.container.querySelector(".recharts-bar-rectangle path")?.getAttribute("d") ?? "";
    expect(roundedPath).toContain("A");
    rounded.unmount();

    const square = render(
      <BarChart data={ranks} xKey="name" series={[{ key: "value" }]} horizontal barRadius={0} />,
    );
    settleAnimation();
    const squarePath = square.container.querySelector(".recharts-bar-rectangle path")?.getAttribute("d") ?? "";
    expect(squarePath.length).toBeGreaterThan(0);
    expect(squarePath).not.toContain("A");
  });
});

describe("PieChart 扇区数据标签（#474）", () => {
  const settleAnimation = () => {
    act(() => {
      vi.advanceTimersByTime(2000);
    });
  };

  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const slices = [
    { name: "协调", value: 60, color: "#007B9D" },
    { name: "担责", value: 40, color: "#E67300" },
  ];

  it("默认 showLabels=false 不渲染扇区标签", () => {
    const { container } = render(<PieChart data={slices} legend={false} />);
    settleAnimation();
    expect(container.querySelector(".recharts-pie-labels")).toBeNull();
  });

  it("showLabels='inside' 默认渲染加粗白色百分比（60% / 40%）且不画牵引线", () => {
    const { container } = render(
      <PieChart
        data={slices}
        startAngle={90}
        endAngle={-270}
        strokeWidth={2}
        legend={false}
        showLabels="inside"
      />,
    );
    settleAnimation();
    const labelTexts = Array.from(container.querySelectorAll('text[data-pie-label="inside"]'));
    expect(labelTexts.map((el) => el.textContent)).toEqual(["60%", "40%"]);
    expect(labelTexts[0]?.getAttribute("fill")).toBe("#ffffff");
    expect(labelTexts[0]?.getAttribute("font-weight")).toBe("600");
    expect(container.querySelectorAll(".recharts-pie-label-line").length).toBe(0);
  });

  it("showLabels='outside' / true 渲染外侧标签与牵引线；labelLine=false 关闭牵引线；支持 labelFormatter", () => {
    const formatter = vi.fn(
      ({ name, percent }: { name: string; value: number; percent: number; index: number }) =>
        `${name} ${Math.round(percent * 100)}%`,
    );
    const withLine = render(
      <PieChart
        data={slices}
        legend={false}
        showLabels="outside"
        labelFormatter={formatter}
      />,
    );
    settleAnimation();
    expect(withLine.container.textContent).toContain("协调 60%");
    expect(withLine.container.textContent).toContain("担责 40%");
    expect(withLine.container.querySelectorAll(".recharts-pie-label-line").length).toBe(2);
    expect(formatter).toHaveBeenCalledWith(
      expect.objectContaining({ name: "协调", value: 60, index: 0 }),
    );
    withLine.unmount();

    const noLine = render(
      <PieChart data={slices} legend={false} showLabels labelLine={false} />,
    );
    settleAnimation();
    expect(noLine.container.textContent).toContain("60%");
    expect(noLine.container.querySelectorAll(".recharts-pie-label-line").length).toBe(0);
  });
});
