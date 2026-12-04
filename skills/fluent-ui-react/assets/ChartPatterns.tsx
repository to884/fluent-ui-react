"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, PointerEvent, ReactNode, RefObject } from "react";
import {
  Button, FluentProvider, Select, teamsHighContrastTheme, webDarkTheme, webLightTheme,
} from "@fluentui/react-components";
import "./chart-patterns.css";

type Mode = "light" | "dark" | "high-contrast";
type Speed = "normal" | "slow";
type PlayMark = (node: Element, frames: Keyframe[], delay?: number, duration?: number) => void;
type Rows = readonly (readonly string[])[];
type Example = {
  title: string;
  caption: string;
  plot?: ReactNode;
  data?: Rows;
  legend?: readonly (readonly [string, string])[];
  motion?: boolean;
};

const themes = { light: webLightTheme, dark: webDarkTheme, "high-contrast": teamsHighContrastTheme };
const normalDuration = parseFloat(webLightTheme.durationNormal);
const slowDuration = parseFloat(webLightTheme.durationSlower);
const formatter = new Intl.NumberFormat("ja-JP");
const groups = [
  { id: "change", range: "01–04", title: "推移と達成", numbers: [1, 2, 3, 4] },
  { id: "compare", range: "05–08", title: "比較と順位", numbers: [5, 6, 7, 8] },
  { id: "detail", range: "09–12", title: "値と内訳", numbers: [9, 10, 11, 12] },
  { id: "context", range: "13–16", title: "基準と強調", numbers: [13, 14, 15, 16] },
];

function useMedia(query: string) {
  const subscribe = useCallback((update: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

function keyframes(node: HTMLElement | SVGElement): Keyframe[] {
  switch (node.dataset.motion) {
    case "grow": return [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }];
    case "grow-x": return [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }];
    case "trace": return [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }];
    case "arc": return [
      { strokeDasharray: `${node.dataset.from ?? 0} 100` },
      { strokeDasharray: node.getAttribute("stroke-dasharray") ?? "" },
    ];
    case "needle": return [
      { transform: `rotate(${node.dataset.angleFrom}deg)` },
      { transform: `rotate(${node.dataset.angleTo}deg)` },
    ];
    case "drum": return [
      { transform: "translateY(0)" },
      { transform: `translateY(${node.style.getPropertyValue("--digit-offset")})` },
    ];
    case "shade": return [{ opacity: 0.4 }, { opacity: 1 }];
    case "fade": return [{ opacity: 0 }, { opacity: 1 }];
    default: return [];
  }
}

function usePlayback(root: RefObject<HTMLDivElement | null>, speed: Speed, reduced: boolean) {
  const animations = useRef(new Map<Element, Animation>());
  const counters = useRef(new Map<Element, number>());
  const seen = useRef(new WeakSet<Element>());
  const stop = useCallback(() => {
    for (const animation of animations.current.values()) animation.cancel();
    animations.current.clear();
    for (const [target, frame] of counters.current) {
      cancelAnimationFrame(frame);
      target.textContent = formatter.format(Number(target.getAttribute("data-count-value")));
    }
    counters.current.clear();
  }, []);

  useEffect(() => stop, [stop]);
  useEffect(() => { if (reduced) stop(); }, [reduced, stop]);

  const cancelMark = useCallback((node: Element) => animations.current.get(node)?.cancel(), []);
  const playMark = useCallback<PlayMark>((node, frames, delay = 0, duration = normalDuration) => {
    if (!frames.length || reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelMark(node);
    const scale = speed === "slow" ? slowDuration / normalDuration : 1;
    const easing = getComputedStyle(node).getPropertyValue("--curveEasyEase").trim() || webLightTheme.curveEasyEase;
    const animation = node.animate(frames, { duration: duration * scale, delay: delay * scale, easing, fill: "backwards" });
    animations.current.set(node, animation);
    const clear = () => {
      if (animations.current.get(node) === animation) animations.current.delete(node);
    };
    animation.addEventListener("finish", clear, { once: true });
    animation.addEventListener("cancel", clear, { once: true });
  }, [cancelMark, reduced, speed]);

  const play = useCallback((card: Element) => {
    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const plot = card.querySelector(".plot");
    if (plot) seen.current.add(plot);
    for (const mark of card.querySelectorAll<HTMLElement | SVGElement>("[data-motion]")) {
      if (mark.dataset.motion !== "count") {
        playMark(mark, keyframes(mark), Number(mark.dataset.delay ?? 0), Number(mark.dataset.duration ?? normalDuration));
        continue;
      }
      cancelAnimationFrame(counters.current.get(mark) ?? 0);
      const total = Number(mark.dataset.countValue);
      const duration = speed === "slow" ? slowDuration : normalDuration;
      const start = performance.now();
      // The accessible text and the data table keep the final value.
      mark.textContent = "0";
      function update(now: number) {
        const elapsed = Math.min((now - start) / duration, 1);
        const progress = elapsed * elapsed * (3 - 2 * elapsed);
        mark.textContent = formatter.format(Math.round(total * progress));
        if (elapsed < 1) counters.current.set(mark, requestAnimationFrame(update));
        else counters.current.delete(mark);
      }
      counters.current.set(mark, requestAnimationFrame(update));
    }
  }, [playMark, reduced, speed]);

  useEffect(() => {
    if (reduced || !root.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, intersectionRatio }) => {
        if (intersectionRatio < 0.45) return;
        observer.unobserve(target);
        const card = target.closest("[data-playable]");
        if (card && !seen.current.has(target)) play(card);
      });
    }, { threshold: 0.45 });
    root.current.querySelectorAll("[data-playable] .plot").forEach(plot => {
      if (!seen.current.has(plot)) observer.observe(plot);
    });
    return () => observer.disconnect();
  }, [play, reduced, root]);

  return { play, playMark, cancelMark };
}

function Legend({ items }: { items: readonly (readonly [string, string])[] }) {
  return <div className="legend">{items.map(([color, label]) => (
    <span key={label}><span className={`swatch ${color}`} aria-hidden="true" />{label}</span>
  ))}</div>;
}

function DataTable({ rows }: { rows: Rows }) {
  const [header, ...body] = rows;
  return (
    <details>
      <summary>データを表示</summary>
      <div className="table-scroll">
        <table className="data-table">
          <thead><tr>{header.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{body.map(([label, ...values]) => (
            <tr key={label}><th scope="row">{label}</th>{values.map((value, column) => <td key={column}>{value}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
    </details>
  );
}

const rankData = [
  { name: "分析", previous: 73, current: 75 },
  { name: "基盤", previous: 68, current: 82 },
  { name: "設計", previous: 58, current: 64 },
];

function Rank({ current }: { current: boolean }) {
  const field = current ? "current" : "previous";
  const sorted = [...rankData].sort((a, b) => b[field] - a[field]);
  return (
    <div className="plot">
      <ol className="rank" aria-label="評価点の順位">{sorted.map((row, i) => (
        <li key={row.name} data-rank-row={row.name}>
          <span aria-hidden="true" data-rank-place>{i + 1}</span><span>{row.name}</span>
          <span className="rank-track" aria-hidden="true"><span className="rank-fill" style={{ width: `${row[field]}%` }} /></span>
          <span data-rank-value>{row[field]}</span>
        </li>
      ))}</ol>
      <output className="state-line" aria-live="polite">{current ? "今期" : "前期"}</output>
    </div>
  );
}

const tooltipValues = [320, 540, 485, 835];
const tooltipX = [58, 128, 198, 268];
const tooltipY = tooltipValues.map(value => 119 - value * 0.098);
const seriesNames = ["東", "西", "南"];

function TooltipControls({ selected, select }: { selected: number; select: (index: number) => void }) {
  return (
    <div className="plot-controls" role="group" aria-label="週を選択">
      {tooltipValues.map((_, index) => (
        <Button key={index} size="small" aria-pressed={selected === index}
          onFocus={() => select(index)} onClick={() => select(index)} onKeyDown={event => {
            const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
            if (!step) return;
            event.preventDefault();
            const buttons = event.currentTarget.parentElement?.querySelectorAll("button");
            buttons?.[(index + step + tooltipValues.length) % tooltipValues.length].focus();
          }}>
          第{index + 1}週
        </Button>
      ))}
      <output className="visually-hidden" aria-live="polite">第{selected + 1}週 {tooltipValues[selected]} 件</output>
    </div>
  );
}

function SeriesControls({ selected, select }: { selected: number; select: (index: number) => void }) {
  return (
    <div className="plot-controls" role="group" aria-label="強調する系列">
      {seriesNames.map((name, index) => (
        <Button size="small" key={name} aria-pressed={selected === index} onClick={() => select(index)}>{name}</Button>
      ))}
      <output className="visually-hidden" aria-live="polite">強調 {seriesNames[selected]}</output>
    </div>
  );
}

function pointerX(event: PointerEvent<SVGSVGElement>) {
  const matrix = event.currentTarget.getScreenCTM();
  if (!matrix) return null;
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()).x;
}

export default function ChartPatterns() {
  const host = useRef<HTMLDivElement>(null);
  const rankPositions = useRef(new Map<Element, number>());
  const previousSeries = useRef(0);
  const [themeMode, setTheme] = useState<Mode | "auto">("auto");
  const [speed, setSpeed] = useState<Speed>("slow");
  const [current, setCurrent] = useState(false);
  const [week, setWeek] = useState(3);
  const [series, setSeries] = useState(0);
  const [status, setStatus] = useState("");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const prefersDark = useMedia("(prefers-color-scheme: dark)");
  const mode = themeMode === "auto" ? (prefersDark ? "dark" : "light") : themeMode;
  const { play, playMark, cancelMark } = usePlayback(host, speed, reduced);

  // Measure the same keyed rows after reordering and animate the position difference.
  useLayoutEffect(() => {
    for (const [row, oldTop] of rankPositions.current) {
      cancelMark(row);
      const offset = oldTop - row.getBoundingClientRect().top;
      if (offset) playMark(row, [{ transform: `translateY(${offset}px)` }, { transform: "translateY(0)" }]);
    }
    rankPositions.current.clear();
  }, [cancelMark, current, playMark]);

  useLayoutEffect(() => {
    if (previousSeries.current === series) return;
    previousSeries.current = series;
    const lines = host.current?.querySelectorAll("#chart-15 .highlight-line");
    if (!lines?.length) return;
    lines.forEach(cancelMark);
    playMark(lines[series], [{ strokeWidth: 2 }, { strokeWidth: 4 }]);
  }, [cancelMark, playMark, series]);

  function toggleRank() {
    rankPositions.current = new Map(
      [...(host.current?.querySelectorAll("[data-rank-row]") ?? [])].map(row => [row, row.getBoundingClientRect().top]),
    );
    setCurrent(previous => !previous);
  }

  function replayVisible() {
    const toolbarBottom = host.current?.querySelector(".toolbar")?.getBoundingClientRect().bottom ?? 0;
    const visible = [...(host.current?.querySelectorAll("[data-playable]") ?? [])].filter(card => {
      const plot = card.querySelector(".plot")?.getBoundingClientRect();
      return plot && Math.min(plot.bottom, innerHeight) - Math.max(plot.top, toolbarBottom, 0) >= plot.height * 0.45;
    });
    visible.forEach(play);
    setStatus(visible.length ? `${visible.length} 件を再生しました。` : "画面内に再生できる作例がありません。");
  }

  function renderExample(number: number) {
    const item = examples[number];
    const id = `chart-${String(number).padStart(2, "0")}`;
    const plot =
      number === 9 ? <TooltipPlot selected={week} select={setWeek} /> :
      number === 15 ? <SeriesPlot selected={series} /> : item.plot;
    return (
      <article className="card" id={id} key={id} aria-labelledby={`${id}-title`} data-playable={item.motion ? "" : undefined}>
        <header className="card-head">
          <h3 id={`${id}-title`}><span className="num">{id.slice(-2)}</span>{item.title}</h3>
          {item.motion && <Button size="small" disabled={reduced} aria-label={`${item.title}のアニメーションを再生`}
            onClick={event => { const card = event.currentTarget.closest("article"); if (card) play(card); }}>再生</Button>}
        </header>
        <figure>
          {number === 8 ? <Rank current={current} /> : <div className="plot">{plot}</div>}
          {item.legend && <Legend items={item.legend} />}
          <figcaption>{item.caption}</figcaption>
        </figure>
        {number === 8 && (
          <div><Button size="small" onClick={toggleRank} aria-pressed={current}>今期の順位を表示</Button></div>
        )}
        {number === 9 && <TooltipControls selected={week} select={setWeek} />}
        {number === 15 && <SeriesControls selected={series} select={setSeries} />}
        {item.data && <DataTable rows={item.data} />}
      </article>
    );
  }

  return (
    <FluentProvider theme={themes[mode]} className="chart-patterns" data-chart-theme={mode} lang="ja">
      <div ref={host}>
        <a className="skip" href="#chart-gallery">作例一覧へ</a>
        <header className="head">
          <div className="wrap head-inner">
            <div><h1>数字とグラフの動き 16例</h1><p>Fluent 2 のデザインと配色で、参照例の動きを見比べるギャラリーです。グラフの数値は説明用のサンプルです。</p></div>
            <ul className="palette" aria-label="使用する色の役割">
              <li><span className="swatch neutral" aria-hidden="true" />ニュートラル</li>
              <li><span className="swatch" aria-hidden="true" />ブランド</li>
              <li><span className="swatch brand-muted" aria-hidden="true" />ブランドの濃淡</li>
              <li><span className="swatch success" aria-hidden="true" />増加</li>
            </ul>
          </div>
        </header>
        <div className="toolbar">
          <div className="wrap toolbar-inner">
            <nav className="toc" aria-label="作例の目次">{groups.map(group => <a key={group.id} href={`#${group.id}`}>{group.title}</a>)}</nav>
            <div className="controls">
              <label htmlFor="chart-theme">テーマ <Select id="chart-theme" size="small" value={themeMode}
                onChange={(_, data) => setTheme(data.value as Mode | "auto")}>
                <option value="auto">OS 設定</option><option value="light">ライト</option>
                <option value="dark">ダーク</option><option value="high-contrast">高コントラスト</option>
              </Select></label>
              <label htmlFor="chart-speed">速度 <Select id="chart-speed" size="small" value={speed} disabled={reduced}
                onChange={(_, data) => setSpeed(data.value as Speed)}>
                <option value="normal">標準（200 ms）</option><option value="slow">ゆっくり（400 ms）</option>
              </Select></label>
              <Button size="small" appearance="primary" disabled={reduced} onClick={replayVisible}>表示中を再生</Button>
            </div>
          </div>
          {reduced && <p className="wrap reduce-note">OS のモーション低減設定に従い、アニメーションは静止表示です。</p>}
          {status && <output className="wrap reduce-note" role="status">{status}</output>}
        </div>
        <main className="wrap" id="chart-gallery">
          {groups.map(group => (
            <section className="group" key={group.id} id={group.id} aria-labelledby={`${group.id}-title`}>
              <header className="section-head"><span className="range">{group.range}</span><h2 id={`${group.id}-title`}>{group.title}</h2></header>
              <div className="gallery">{group.numbers.map(renderExample)}</div>
            </section>
          ))}
        </main>
      </div>
    </FluentProvider>
  );
}

function TooltipPlot({ selected, select }: { selected: number; select: (index: number) => void }) {
  const x = tooltipX[selected];
  const y = tooltipY[selected];
  const calloutX = Math.max(82, Math.min(270, x));
  const calloutY = selected === 3 ? y - 24 : Math.max(21, y - 24);
  const calloutTransform = `translate(${calloutX} ${calloutY})`;

  function move(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerType !== "mouse") return;
    const x = pointerX(event);
    if (x === null) return;
    const nearest = tooltipX.reduce((index, candidate, i) =>
      Math.abs(x - candidate) < Math.abs(x - tooltipX[index]) ? i : index, 0);
    select(nearest);
  }

  return (
    <svg onPointerMove={move} className="tooltip" viewBox="0 0 320 146" aria-hidden="true">
      <text x="30" y="123.0" textAnchor="end">0</text>
      <path className="gridline" d="M36 70H301" />
      <text x="30" y="74.0" textAnchor="end">500</text>
      <path className="gridline" d="M36 21H301" />
      <text x="30" y="25.0" textAnchor="end">1000</text>
      <text x="38" y="12" textAnchor="start" className="unit">件</text>
      <path className="line" d="M58.0 87.6 L128.0 66.1 L198.0 71.5 L268.0 37.2" data-motion="trace" pathLength="1" />
      <text x="58" y="136" textAnchor="middle">第1週</text>
      <text x="128" y="136" textAnchor="middle">第2週</text>
      <text x="198" y="136" textAnchor="middle">第3週</text>
      <text x="268" y="136" textAnchor="middle">第4週</text>
      <g data-motion="fade" data-delay="200" data-duration="100">
        <circle cx="58.0" cy="87.6" r="3" className="mark" />
        <circle cx="128.0" cy="66.1" r="3" className="mark" />
        <circle cx="198.0" cy="71.5" r="3" className="mark" />
        <circle cx="268.0" cy="37.2" r="3" className="mark" />
        <circle cx={x} cy={y} r="6" className="point-active" />
        <g className="callout" transform={calloutTransform}>
          <rect x="-41" y="-13" width="82" height="25" rx="4" className="callout-bg" />
          <text x="0" y="4" textAnchor="middle" className="callout-value">{tooltipValues[selected]} 件</text>
        </g>
        <circle cx="58.0" cy="87.6" r="13" className="point-hit" onPointerDown={() => select(0)} />
        <circle cx="128.0" cy="66.1" r="13" className="point-hit" onPointerDown={() => select(1)} />
        <circle cx="198.0" cy="71.5" r="13" className="point-hit" onPointerDown={() => select(2)} />
        <circle cx="268.0" cy="37.2" r="13" className="point-hit" onPointerDown={() => select(3)} />
      </g>
      <path className="axis" d="M36 119H301" />
    </svg>
  );
}

function SeriesPlot({ selected }: { selected: number }) {
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true">
      <text x="30" y="123.0" textAnchor="end">0</text>
      <path className="gridline" d="M36 71H301" />
      <text x="30" y="75.0" textAnchor="end">50</text>
      <path className="gridline" d="M36 23H301" />
      <text x="30" y="27.0" textAnchor="end">100</text>
      <text x="38" y="12" textAnchor="start" className="unit">件</text>
      <path className={"line highlight-line" + (selected === 0 ? " is-active" : "")} d="M76.0 86.4 L164.0 67.2 L252.0 45.1" data-highlight-series="0" />
      <text x="264" y="49.08" textAnchor="start" className="strong">東</text>
      <path className={"line highlight-line" + (selected === 1 ? " is-active" : "")} d="M76.0 95.0 L164.0 84.4 L252.0 72.9" data-highlight-series="1" strokeDasharray="6 4" />
      <text x="264" y="76.92" textAnchor="start" className="strong">西</text>
      <path className={"line highlight-line" + (selected === 2 ? " is-active" : "")} d="M76.0 101.7 L164.0 95.0 L252.0 88.3" data-highlight-series="2" strokeDasharray="2 4" />
      <text x="264" y="92.28" textAnchor="start" className="strong">南</text>
      <text x="76" y="137" textAnchor="middle">4月</text>
      <text x="164" y="137" textAnchor="middle">5月</text>
      <text x="252" y="137" textAnchor="middle">6月</text>
      <path className="axis" d="M36 119H301" />
    </svg>
  );
}

// Draw the zero-axis paths last so they stay visible in front of the marks.
const examples: Record<number, Example> = {
  1: {
    title: "縦棒の伸び",
    caption: "売上の大小を、共通のゼロ基準から伸びる棒で比較。",
    motion: true,
    plot: (
      <svg viewBox="0 0 320 150" aria-hidden="true">
        <text x="30" y="123.0" textAnchor="end">0</text>
        <path className="gridline" d="M36 71H301" />
        <text x="30" y="75.0" textAnchor="end">50</text>
        <path className="gridline" d="M36 23H301" />
        <text x="30" y="27.0" textAnchor="end">100</text>
        <text x="38" y="12" textAnchor="start" className="unit">万円</text>
        <rect className="mark" x="57" y="82.52" width="38" height="36.48" data-motion="grow" data-delay="0" />
        <text x="76" y="77.52000000000001" textAnchor="middle" className="strong">38</text>
        <text x="76" y="137" textAnchor="middle">4月</text>
        <rect className="mark" x="145" y="64.28" width="38" height="54.72" data-motion="grow" data-delay="50" />
        <text x="164" y="59.28" textAnchor="middle" className="strong">57</text>
        <text x="164" y="137" textAnchor="middle">5月</text>
        <rect className="mark" x="233" y="46.04" width="38" height="72.96" data-motion="grow" data-delay="100" />
        <text x="252" y="41.040000000000006" textAnchor="middle" className="strong">76</text>
        <text x="252" y="137" textAnchor="middle">6月</text>
        <path className="axis" d="M36 119H301" />
      </svg>
    ),
    data: [
      ["月", "売上（万円）"],
      ["4月", "38"],
      ["5月", "57"],
      ["6月", "76"],
    ],
  },
  2: {
    title: "折れ線の描画",
    caption: "売上の推移を時間軸に沿って一度だけ描画。",
    motion: true,
    plot: (
      <svg viewBox="0 0 320 150" aria-hidden="true">
        <text x="30" y="123.0" textAnchor="end">0</text>
        <path className="gridline" d="M36 71H301" />
        <text x="30" y="75.0" textAnchor="end">50</text>
        <path className="gridline" d="M36 23H301" />
        <text x="30" y="27.0" textAnchor="end">100</text>
        <text x="38" y="12" textAnchor="start" className="unit">万円</text>
        <path className="line" d="M56.0 91.2 L131.0 73.9 L206.0 78.7 L281.0 53.7" data-motion="trace" pathLength="1" />
        <circle cx="281.0" cy="53.7" r="4" className="mark" />
        <text x="285" y="44.72" textAnchor="middle" className="strong">68</text>
        <text x="56" y="137" textAnchor="middle">3月</text>
        <text x="131" y="137" textAnchor="middle">4月</text>
        <text x="206" y="137" textAnchor="middle">5月</text>
        <text x="281" y="137" textAnchor="middle">6月</text>
        <path className="axis" d="M36 119H301" />
      </svg>
    ),
    data: [
      ["月", "売上（万円）"],
      ["3月", "29"],
      ["4月", "47"],
      ["5月", "42"],
      ["6月", "68"],
    ],
  },
  3: {
    title: "ドーナツの塗り進め",
    caption: "数値は先に表示し、達成分の円弧を塗り進める。",
    motion: true,
    plot: (
      <svg viewBox="0 0 320 150" aria-hidden="true">
        <circle cx="160" cy="64" r="53.75" className="track" />
        <circle cx="160" cy="64" r="53.75" className="arc" pathLength="100" transform="rotate(-90 160 64)" strokeDasharray="72 100" data-motion="arc" />
        <text x="160" y="72" textAnchor="middle" className="metric-text">72%</text>
        <text x="160" y="142" textAnchor="middle">達成 72% ／ 残り 28%</text>
      </svg>
    ),
    legend: [["", "達成"], ["ring-rest", "残り"]],
    data: [
      ["内訳", "割合"],
      ["達成", "72%"],
      ["残り", "28%"],
    ],
  },
  4: {
    title: "KPI カード",
    caption: "売上を 0 から確定値まで数え上げ、前月比は先に表示。",
    motion: true,
    plot: (
      <div className="metric">
        <span>6月の売上</span>
        <p className="value">
          <span className="visually-hidden">1,280 万円</span>
          <span aria-hidden="true">
            <span className="counting-number" data-final-number="1,280"><span data-motion="count" data-count-value="1280">1,280</span></span>
            <span className="suffix">万円</span>
          </span>
        </p>
        <p className="kpi-comparison">前月比 +12.0%</p>
      </div>
    ),
    data: [
      ["項目", "値"],
      ["6月の売上", "1,280 万円"],
      ["前月比", "+12.0%"],
    ],
  },
  5: {
    title: "ゲージ",
    caption: "針と円弧が目盛りの左端（0）から満足度（78）まで動く。",
    motion: true,
    plot: (
      <svg viewBox="0 0 320 158" aria-hidden="true">
        <path d="M74 116A86 86 0 0 1 246 116" className="track" />
        <path d="M74 116A86 86 0 0 1 246 116" className="arc" pathLength="100" strokeDasharray="78 100" data-motion="arc" data-from="0" />
        <g className="needle" style={{ transform: "rotate(50.4deg)" }} data-motion="needle" data-angle-from="-90" data-angle-to="50.4">
          <path d="M160 116L160 53" className="line neutral-line" />
        </g>
        <circle cx="160.0" cy="116.0" r="5" className="neutral-mark" />
        <text x="69" y="136" textAnchor="middle">0</text>
        <text x="251" y="136" textAnchor="middle">100</text>
        <text x="160" y="147" textAnchor="middle" className="strong">78 / 100</text>
      </svg>
    ),
    legend: [["", "満足度"], ["ring-rest", "上限まで"]],
    data: [
      ["項目", "値（100点満点）"],
      ["再生の起点", "0"],
      ["満足度", "78"],
    ],
  },
  6: {
    title: "横棒の比較",
    caption: "3地域の件数を、同じゼロ基準から同時に伸ばす。",
    motion: true,
    plot: (
      <svg viewBox="0 0 320 150" aria-hidden="true">
        <text x="45" y="38" textAnchor="end">東</text>
        <rect className="mark" x="56" y="26" width="180.4" height="17" data-motion="grow-x" />
        <text x="243.4" y="38" textAnchor="start" className="strong">82</text>
        <text x="45" y="70" textAnchor="end">西</text>
        <rect className="mark" x="56" y="58" width="147.4" height="17" data-motion="grow-x" />
        <text x="210.4" y="70" textAnchor="start" className="strong">67</text>
        <text x="45" y="102" textAnchor="end">南</text>
        <rect className="mark" x="56" y="90" width="118.8" height="17" data-motion="grow-x" />
        <text x="181.8" y="102" textAnchor="start" className="strong">54</text>
        <text x="56" y="145" textAnchor="middle">0</text>
        <text x="295" y="145" textAnchor="end" className="unit">件</text>
        <path className="axis" d="M56 15V127H295" />
      </svg>
    ),
    data: [
      ["地域", "件数"],
      ["東", "82"],
      ["西", "67"],
      ["南", "54"],
    ],
  },
  7: {
    title: "増減バッジ",
    caption: "件数を0件から数え上げ、右側に推移を描く。増減は矢印と文言で表示。",
    motion: true,
    plot: (
      <div className="kpi">
        <div className="metric">
          <span>今月の目標達成件数</span>
          <p className="value">
            <span className="visually-hidden">346 件</span>
            <span aria-hidden="true">
              <span className="counting-number" data-final-number="346"><span data-motion="count" data-count-value="346">346</span></span>
              <span className="suffix">件</span>
            </span>
          </p>
          <p className="delta-badge"><span aria-hidden="true">↑</span>{" 前月より 12.3% 増加"}</p>
        </div>
        <svg viewBox="0 0 108 60" aria-hidden="true">
          <path className="line" d="M3.0 48.5 L37.0 25.2 L71.0 31.6 L105.0 11.4" data-motion="trace" pathLength="1" />
        </svg>
      </div>
    ),
    data: [
      ["月", "目標達成件数"],
      ["3月", "276"],
      ["4月", "320"],
      ["5月", "308"],
      ["6月", "346"],
    ],
  },
  8: {
    title: "順位の入れ替え",
    caption: "前期と今期を切り替え、同じ項目が順位を移る動きを見る。",
    data: [
      ["項目", "前期（点）", "今期（点）"],
      ["分析", "73", "75"],
      ["基盤", "68", "82"],
      ["設計", "58", "64"],
    ],
  },
  9: {
    title: "ツールチップ",
    caption: "折れ線を描いてから点と吹き出しを表示。ポインターか週ボタンで値を切り替える。",
    motion: true,
    data: [
      ["週", "件数"],
      ["第1週", "320"],
      ["第2週", "540"],
      ["第3週", "485"],
      ["第4週", "835"],
    ],
  },
  10: {
    title: "ヒートマップ",
    caption: "依頼件数を濃淡と実数で表示。マスはまとめてフェード。",
    motion: true,
    plot: (
      <table className="heat" aria-label="週・曜日別の依頼件数">
        <thead>
          <tr><th scope="col">週</th><th scope="col">月</th><th scope="col">火</th><th scope="col">水</th><th scope="col">木</th><th scope="col">金</th></tr>
        </thead>
        <tbody data-motion="shade">
          <tr><th scope="row">1</th><td data-band="1">2</td><td data-band="2">7</td><td data-band="3">10</td><td data-band="4">12</td><td data-band="2">6</td></tr>
          <tr><th scope="row">2</th><td data-band="2">4</td><td data-band="3">8</td><td data-band="4">13</td><td data-band="3">10</td><td data-band="2">7</td></tr>
          <tr><th scope="row">3</th><td data-band="1">2</td><td data-band="2">5</td><td data-band="2">7</td><td data-band="3">9</td><td data-band="1">3</td></tr>
          <tr><th scope="row">4</th><td data-band="2">5</td><td data-band="3">9</td><td data-band="4">12</td><td data-band="4">14</td><td data-band="3">8</td></tr>
        </tbody>
      </table>
    ),
    legend: [["heat-1", "0–3"], ["heat-2", "4–7"], ["heat-3", "8–11"], ["heat-4", "12 以上"]],
  },
  11: {
    title: "オドメーター",
    caption: "ドラムが 0000 から 3864 まで回転する。",
    motion: true,
    plot: (
      <div className="metric">
        <span>累計利用者数</span>
        <div className="digits value" aria-hidden="true">
          <span className="drum">
            <span className="drum-track" style={{ "--digit-offset": "-3.36em" } as CSSProperties} data-motion="drum" data-delay="0">
              <span>0</span>
              <span>1</span>
              <span>2</span>
              <span>3</span>
            </span>
          </span>
          <span className="drum">
            <span className="drum-track" style={{ "--digit-offset": "-8.96em" } as CSSProperties} data-motion="drum" data-delay="50">
              <span>0</span>
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
              <span>6</span>
              <span>7</span>
              <span>8</span>
            </span>
          </span>
          <span className="drum">
            <span className="drum-track" style={{ "--digit-offset": "-6.72em" } as CSSProperties} data-motion="drum" data-delay="100">
              <span>0</span>
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
              <span>6</span>
            </span>
          </span>
          <span className="drum">
            <span className="drum-track" style={{ "--digit-offset": "-4.48em" } as CSSProperties} data-motion="drum" data-delay="150">
              <span>0</span>
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
            </span>
          </span>
          <span className="suffix">人</span>
        </div>
        <p className="visually-hidden">3,864 人</p>
        <p className="state-line">6月30日現在</p>
      </div>
    ),
    data: [
      ["集計日", "累計利用者数"],
      ["6月30日", "3,864 人"],
    ],
  },
  12: {
    title: "積み上げ棒",
    caption: "内訳は段ごとにまとめて出し、合計は先に表示。",
    motion: true,
    plot: (
      <svg viewBox="0 0 320 150" aria-hidden="true">
        <text x="30" y="123.0" textAnchor="end">0</text>
        <path className="gridline" d="M36 71H301" />
        <text x="30" y="75.0" textAnchor="end">50</text>
        <path className="gridline" d="M36 23H301" />
        <text x="30" y="27.0" textAnchor="end">100</text>
        <text x="38" y="12" textAnchor="start" className="unit">件</text>
        <rect className="mark" x="55" y="88.28" width="42" height="30.72" data-motion="grow" data-delay="0" />
        <rect className="stack-partner" x="55" y="76.76" width="42" height="11.52" data-motion="grow" data-delay="50" />
        <rect className="stack-other" x="55" y="71" width="42" height="5.76" data-motion="grow" data-delay="100" />
        <text x="76" y="63.0" textAnchor="middle" className="strong">50</text>
        <text x="76" y="137" textAnchor="middle">4月</text>
        <rect className="mark" x="143" y="79.64" width="42" height="39.36" data-motion="grow" data-delay="0" />
        <rect className="stack-partner" x="143" y="66.2" width="42" height="13.44" data-motion="grow" data-delay="50" />
        <rect className="stack-other" x="143" y="58.52" width="42" height="7.68" data-motion="grow" data-delay="100" />
        <text x="164" y="50.52" textAnchor="middle" className="strong">63</text>
        <text x="164" y="137" textAnchor="middle">5月</text>
        <rect className="mark" x="231" y="71.96" width="42" height="47.04" data-motion="grow" data-delay="0" />
        <rect className="stack-partner" x="231" y="52.76" width="42" height="19.2" data-motion="grow" data-delay="50" />
        <rect className="stack-other" x="231" y="42.2" width="42" height="10.56" data-motion="grow" data-delay="100" />
        <text x="252" y="34.2" textAnchor="middle" className="strong">80</text>
        <text x="252" y="137" textAnchor="middle">6月</text>
        <path className="axis" d="M36 119H301" />
      </svg>
    ),
    legend: [["", "自社"], ["stack-partner", "協力先"], ["stack-other", "その他"]],
    data: [
      ["月", "自社（件）", "協力先（件）", "その他（件）", "合計（件）"],
      ["4月", "32", "12", "6", "50"],
      ["5月", "41", "14", "8", "63"],
      ["6月", "49", "20", "11", "80"],
    ],
  },
  13: {
    title: "前年比の重ね表示",
    caption: "幅広の点線で前年を残し、今年を重ねる。",
    motion: true,
    plot: (
      <svg viewBox="0 0 320 150" aria-hidden="true">
        <text x="30" y="123.0" textAnchor="end">0</text>
        <path className="gridline" d="M36 71H301" />
        <text x="30" y="75.0" textAnchor="end">50</text>
        <path className="gridline" d="M36 23H301" />
        <text x="30" y="27.0" textAnchor="end">100</text>
        <text x="38" y="12" textAnchor="start" className="unit">万円</text>
        <rect className="previous" x="51" y="74.84" width="50" height="44.16" />
        <rect className="mark" x="60" y="81.56" width="32" height="37.44" data-motion="grow" />
        <text x="76" y="137" textAnchor="middle">4月</text>
        <rect className="previous" x="139" y="64.28" width="50" height="54.72" />
        <rect className="mark" x="148" y="53.72" width="32" height="65.28" data-motion="grow" />
        <text x="164" y="137" textAnchor="middle">5月</text>
        <rect className="previous" x="227" y="50.84" width="50" height="68.16" />
        <rect className="mark" x="236" y="43.16" width="32" height="75.84" data-motion="grow" />
        <text x="252" y="137" textAnchor="middle">6月</text>
        <path className="axis" d="M36 119H301" />
      </svg>
    ),
    legend: [["outline", "前年"], ["", "今年"]],
    data: [
      ["月", "前年（万円）", "今年（万円）"],
      ["4月", "46", "39"],
      ["5月", "57", "68"],
      ["6月", "71", "79"],
    ],
  },
  14: {
    title: "散布図",
    caption: "原点に近い点から X 軸の正方向へ1点ずつ表示し、最後に傾向線をフェードイン。",
    motion: true,
    plot: (
      <svg viewBox="0 0 320 150" aria-hidden="true">
        <text x="30" y="123.0" textAnchor="end">0</text>
        <path className="gridline" d="M36 71H301" />
        <text x="30" y="75.0" textAnchor="end">50</text>
        <path className="gridline" d="M36 23H301" />
        <text x="30" y="27.0" textAnchor="end">100</text>
        <text x="38" y="12" textAnchor="start" className="unit">評価点</text>
        <path className="line neutral-line" d="M68.0 91.5 L292.0 45.2" data-motion="fade" data-delay="500" strokeDasharray="5 4" />
        <circle cx="68.0" cy="93.1" r="4.5" className="mark" data-motion="fade" data-duration="50" data-delay="0" />
        <circle cx="100.0" cy="79.6" r="4.5" className="mark" data-motion="fade" data-duration="50" data-delay="50" />
        <circle cx="125.6" cy="45.1" r="5.5" className="outlier" data-motion="fade" data-duration="50" data-delay="100" />
        <circle cx="132.0" cy="86.4" r="4.5" className="mark" data-motion="fade" data-duration="50" data-delay="150" />
        <circle cx="164.0" cy="64.3" r="4.5" className="mark" data-motion="fade" data-duration="50" data-delay="200" />
        <circle cx="196.0" cy="71.0" r="4.5" className="mark" data-motion="fade" data-duration="50" data-delay="250" />
        <circle cx="228.0" cy="57.6" r="4.5" className="mark" data-motion="fade" data-duration="50" data-delay="300" />
        <circle cx="253.6" cy="92.1" r="5.5" className="outlier" data-motion="fade" data-duration="50" data-delay="350" />
        <circle cx="260.0" cy="45.1" r="4.5" className="mark" data-motion="fade" data-duration="50" data-delay="400" />
        <circle cx="292.0" cy="49.9" r="4.5" className="mark" data-motion="fade" data-duration="50" data-delay="450" />
        <text x="36" y="137" textAnchor="middle">0</text>
        <text x="100" y="137" textAnchor="middle">2</text>
        <text x="164" y="137" textAnchor="middle">4</text>
        <text x="228" y="137" textAnchor="middle">6</text>
        <text x="292" y="137" textAnchor="middle">8</text>
        <text x="317" y="137" textAnchor="end" className="unit">時間</text>
        <path className="axis" d="M36 119H301" />
      </svg>
    ),
    legend: [["", "通常値"], ["outlier-swatch", "外れ値"], ["dash2", "傾向線（外れ値を除く）"]],
    data: [
      ["作業時間（時間）", "評価（点）", "区分"],
      ["1", "27", "通常値"],
      ["2", "41", "通常値"],
      ["2.8", "77", "外れ値"],
      ["3", "34", "通常値"],
      ["4", "57", "通常値"],
      ["5", "50", "通常値"],
      ["6", "64", "通常値"],
      ["6.8", "28", "外れ値"],
      ["7", "77", "通常値"],
      ["8", "72", "通常値"],
    ],
  },
  15: {
    title: "1 系列の強調",
    caption: "系列を選び、線の太さ・色・線種の組み合わせを確認。",
    data: [
      ["月", "東（件）", "西（件）", "南（件）"],
      ["4月", "34", "25", "18"],
      ["5月", "54", "36", "25"],
      ["6月", "77", "48", "32"],
    ],
  },
  16: {
    title: "目標ライン",
    caption: "達成はブランド色、未達は同じブランドの淡色。判定は文言でも示す。",
    motion: true,
    plot: (
      <svg viewBox="0 0 320 150" aria-hidden="true">
        <text x="30" y="123.0" textAnchor="end">0</text>
        <path className="gridline" d="M36 71H301" />
        <text x="30" y="75.0" textAnchor="end">50</text>
        <path className="gridline" d="M36 23H301" />
        <text x="30" y="27.0" textAnchor="end">100</text>
        <text x="38" y="12" textAnchor="start" className="unit">件</text>
        <rect className="goal-unreached" x="53" y="67.16" width="46" height="51.84" data-motion="grow" />
        <text x="76" y="83.16" textAnchor="middle" className="strong">未達 54</text>
        <text x="76" y="137" textAnchor="middle">4月</text>
        <rect className="goal-unreached" x="141" y="55.64" width="46" height="63.36" data-motion="grow" />
        <text x="164" y="71.64" textAnchor="middle" className="strong">未達 66</text>
        <text x="164" y="137" textAnchor="middle">5月</text>
        <rect className="mark" x="229" y="34.52" width="46" height="84.48" data-motion="grow" />
        <text x="252" y="26.52000000000001" textAnchor="middle" className="strong">達成 88</text>
        <text x="252" y="137" textAnchor="middle">6月</text>
        <path className="target" d="M36 47H301" />
        <text x="41" y="42.0" textAnchor="start" className="strong">目標 75</text>
        <path className="axis" d="M36 119H301" />
      </svg>
    ),
    legend: [["", "達成"], ["brand-muted", "未達"]],
    data: [
      ["月", "実績（件）", "目標（件）", "判定"],
      ["4月", "54", "75", "未達"],
      ["5月", "66", "75", "未達"],
      ["6月", "88", "75", "達成"],
    ],
  },
};
