"use client";

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import {
  Button, Checkbox, Field, FluentProvider, Select, makeStyles, mergeClasses,
  shorthands, tokens, useFluent, webDarkTheme, webLightTheme,
} from "@fluentui/react-components";
import {
  ArrowCounterclockwise20Regular, ChevronDown20Regular, ChevronLeft20Regular, ChevronRight20Regular,
  ChevronUp20Regular, Eye20Regular, Play20Regular, Stop20Regular,
} from "@fluentui/react-icons";
import { lpMotionPhoto } from "./lp-motion-photo";

export const lpMotionExamples = [
  ["01", "フェードアップ", "カードが下から上へ滑りながら表示されます。"],
  ["02", "スタッガー", "各カードをフェードアップで、100 ms ずつずらして表示します。"],
  ["03", "パララックス", "再生すると、2番目のカードが下から所定の位置に入ります。"],
  ["04", "カウントアップ", "確定値と単位を固定し、見える数字だけを数え上げます。"],
  ["05", "マーキー", "ロゴが右から左へ1枠ずつ進み、移動のたびに1,500 ms待ちます。"],
  ["06", "スプリットテキスト", "見出しの文字が左から順にせり上がります。"],
  ["07", "タイプライター", "カーソルの位置に1文字ずつ入力します。文字揃えを選べます。"],
  ["08", "ホバーで浮く", "ポインターを重ねるか、フォーカスするとカードが影を伴って浮きます。"],
  ["09", "シャイン", "ボタンにポインターを重ねると光の帯が左から右へ通過します。"],
  ["10", "スティッキーヘッダー", "プレビューをスクロールすると見出しが上端に残ります。"],
  ["11", "読了バー", "固定見出しと本文の境で、読了率に応じてバーが伸びます。"],
  ["12", "ケンバーンズ", "写真の枠内で圧力計に一度だけ寄ります。"],
  ["13", "アコーディオン", "質問を開くとカードが下に伸び、閉じると元の高さに縮みます。"],
  ["14", "スライダー", "丸いボタンで選んだカードまで横にスライドします。"],
  ["15", "ページ遷移", "ページを短い Fade で切り替え、ナビゲーションは同じ位置に残します。"],
  ["16", "ラインアニメーション", "始点から線を描き、終点で描画速度を半分に落とします。"],
] as const;

export type LpMotionId = (typeof lpMotionExamples)[number][0];
type Mark = { node: Element; frames: Keyframe[]; ms?: number; delay?: number; curve?: string; iterations?: number };
type Run = { animations: Animation[]; frame: number; render?: (value: number) => void; scroller?: HTMLElement };
type PlayOptions = Pick<Run, "render" | "scroller"> & { result?: string };

const easing = webLightTheme.curveEasyEase;
const normal = parseFloat(webLightTheme.durationNormal);
const fast = parseFloat(webLightTheme.durationFaster);
const slow = parseFloat(webLightTheme.durationSlow);
const slower = parseFloat(webLightTheme.durationSlower);
const ultraSlow = parseFloat(webLightTheme.durationUltraSlow);
const fade = [{ opacity: 0 }, { opacity: 1 }];
const rise = [{ transform: "translateY(16px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }];
const heading = "受付を一つにまとめる";
const typingText = "問い合わせを、次の仕事につなぐ。";
const typingLetters = Array.from(typingText);
const companies = ["東浜工業", "白峰電機", "南町設備", "北原製作", "青谷運輸", "三木商事"];
const guides = [
  ["導入ガイド", "対象部署、手順、必要な時間を確認できます。"],
  ["よくある質問", "よくある疑問と、解決に必要な手順を確認できます。"],
  ["設定の作例", "受付フォームの設定例を確認できます。"],
] as const;
const questions = [
  ["誰が参加できますか？", "導入を検討している部署の方なら、どなたでも参加できます。"],
  ["資料は後から見られますか？", "説明会の翌日に、参加者へ資料を共有します。"],
] as const;
const quotes = [
  ["依頼先で迷うことが減りました", "受付担当"],
  ["他の担当者の対応状況も見られます", "業務担当"],
  ["引き継ぎのときに経緯を追えます", "チームリーダー"],
] as const;
const steps = [
  ["申し込む", "日程と参加者を選びます。"],
  ["事前に準備する", "当日の案内と接続先を確認します。"],
  ["説明会に参加する", "案内メールのリンクから入室できます。"],
] as const;
const paragraphs = [
  ["目的", "依頼の処理状況を担当者全員で把握できます。"],
  ["手順", "新しい依頼を開き、担当者と期限を設定します。"],
  ["補足", "回答後は、対応済みとして記録が残ります。"],
] as const;

const useStyles = makeStyles({
  root: { minInlineSize: 0, color: tokens.colorNeutralForeground1 },
  reduced: { "& button": { transitionDuration: "0ms" } },
  gallery: { maxInlineSize: "70rem", marginInline: "auto", ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalL) },
  stack: { display: "grid", minInlineSize: 0, gap: tokens.spacingVerticalM },
  actions: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: tokens.spacingHorizontalS },
  choices: { flex: "1 1 12rem", minInlineSize: 0 },
  frame: {
    overflow: "clip", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusXLarge), backgroundColor: tokens.colorNeutralBackground1,
  },
  controls: { ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalL) },
  stage: {
    display: "grid", alignItems: "center", minBlockSize: "320px", minInlineSize: 0,
    ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalL),
    borderBlockStartWidth: "1px", borderBlockStartStyle: "solid", borderBlockStartColor: tokens.colorNeutralStroke2,
    backgroundColor: tokens.colorNeutralBackground2,
  },
  scene: { width: "100%", maxInlineSize: "39rem", marginInline: "auto", minInlineSize: 0 },
  alignStart: { alignSelf: "start" },
  title: { ...shorthands.margin(0), fontSize: tokens.fontSizeBase500, lineHeight: tokens.lineHeightBase500 },
  text: { ...shorthands.margin(0) },
  quiet: { color: tokens.colorNeutralForeground2 },
  status: { minBlockSize: tokens.lineHeightBase300 },
  panel: {
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), ...shorthands.borderRadius(tokens.borderRadiusLarge),
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM), backgroundColor: tokens.colorNeutralBackground1,
  },
  accent: { color: tokens.colorBrandForeground2, backgroundColor: tokens.colorBrandBackground2, ...shorthands.borderColor(tokens.colorBrandStroke1) },
  tiles: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 130px), 1fr))", gap: tokens.spacingHorizontalS },
  logos: {
    display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: tokens.spacingHorizontalXS,
    listStyleType: "none", ...shorthands.padding(0, "2px"), ...shorthands.margin(0),
  },
  logo: {
    display: "grid", placeItems: "center", minBlockSize: "50px", textAlign: "center", overflowWrap: "anywhere",
    fontSize: "clamp(.5625rem, 1.5vw, .875rem)", fontWeight: tokens.fontWeightSemibold,
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), ...shorthands.borderRadius(tokens.borderRadiusLarge),
  },
  clip: { overflow: "clip" },
  position: { position: "relative" },
  logoCopy: { position: "absolute", insetBlockStart: 0, insetInlineStart: "100%", inlineSize: "100%" },
  metric: { fontSize: "clamp(2rem, 6vw, 3.7rem)", fontVariantNumeric: "tabular-nums", textAlign: "end", display: "inline-block", inlineSize: "5ch" },
  letterClip: { display: "inline-block", overflow: "clip", verticalAlign: "bottom" },
  letter: { display: "block" },
  editor: { minBlockSize: "4em", overflowWrap: "anywhere" },
  caret: {
    display: "inline-block", inlineSize: "2px", blockSize: "1em", marginInlineStart: "2px",
    verticalAlign: "-.08em", backgroundColor: tokens.colorBrandStroke1,
    "@media (forced-colors: active)": { forcedColorAdjust: "none", backgroundColor: "Highlight" },
  },
  liftGrid: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: tokens.spacingHorizontalS, paddingBlockStart: "20px" },
  lift: {
    minInlineSize: 0, justifyContent: "stretch", overflow: "visible", ...shorthands.padding(0),
    ":hover > span": { boxShadow: tokens.shadow8 },
    "&:not([data-still]):hover > span": { transform: "translateY(-25%)" },
    "&:not([data-still]):focus-visible > span": { transform: "translateY(-25%)" },
    "&:not([data-still])[data-fui-focus-visible] > span": { transform: "translateY(-25%)" },
    "&:is(:focus-visible, [data-fui-focus-visible])": {
      ...shorthands.borderColor("transparent"), boxShadow: "none", outlineStyle: "none",
      "& > span": {
        boxShadow: tokens.shadow8, outlineColor: tokens.colorStrokeFocus2,
        outlineStyle: "solid", outlineWidth: tokens.strokeWidthThick, outlineOffset: tokens.strokeWidthThick,
      },
    },
  },
  liftFace: {
    minBlockSize: "78px", display: "grid", placeItems: "center", inlineSize: "100%", whiteSpace: "normal",
    ...shorthands.padding(tokens.spacingHorizontalXS), ...shorthands.borderRadius(tokens.borderRadiusLarge),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow4, transitionProperty: "transform, box-shadow", transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
  },
  noTransition: { transitionDuration: "0ms" },
  streak: {
    position: "absolute", insetBlock: "-10%", insetInlineStart: "-40%", inlineSize: "25%",
    transform: "skewX(-22deg)", pointerEvents: "none",
    backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 50%, transparent)`,
  },
  scroll: {
    blockSize: "232px", overflowY: "auto", overscrollBehavior: "contain", scrollbarGutter: "stable",
    ...shorthands.border("1px", "solid", tokens.colorNeutralStrokeAccessible), ...shorthands.borderRadius(tokens.borderRadiusLarge),
    backgroundColor: tokens.colorNeutralBackground1,
    scrollbarColor: `${tokens.colorNeutralStrokeAccessible} ${tokens.colorNeutralBackground1}`,
    ":focus-visible": { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: "2px" },
    "@media (forced-colors: active)": { scrollbarColor: "auto" },
  },
  sticky: { position: "sticky", insetBlockStart: 0, zIndex: 1, backgroundColor: tokens.colorNeutralBackground1 },
  scrolled: { boxShadow: tokens.shadow4 },
  inset: { ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalL) },
  paragraph: { minBlockSize: "106px", borderBlockEndWidth: "1px", borderBlockEndStyle: "solid", borderBlockEndColor: tokens.colorNeutralStroke2 },
  progress: {
    blockSize: "4px", backgroundColor: tokens.colorNeutralStroke2,
    "@media (forced-colors: active)": { ...shorthands.border("1px", "solid", "CanvasText") },
  },
  fill: {
    display: "block", blockSize: "100%", backgroundColor: tokens.colorBrandStroke1,
    "@media (forced-colors: active)": { forcedColorAdjust: "none", backgroundColor: "Highlight" },
  },
  photo: { blockSize: "clamp(154px, 20vw, 226px)", overflow: "clip", ...shorthands.borderRadius(tokens.borderRadiusLarge) },
  image: { display: "block", inlineSize: "100%", blockSize: "100%", objectFit: "cover", objectPosition: "53% 57%", transformOrigin: "53% 57%", transform: "scale(1.12)" },
  faqButton: { inlineSize: "100%", justifyContent: "space-between" },
  answer: { overflow: "clip", blockSize: "0px", "&[aria-hidden=false]": { blockSize: "auto" } },
  carousel: { display: "grid", gridAutoFlow: "column", gridAutoColumns: "100%" },
  quote: { minBlockSize: "114px" },
  dots: { display: "flex", justifyContent: "center" },
  dot: {
    inlineSize: "40px", minInlineSize: "40px", blockSize: "40px",
    "::before": { content: '""', inlineSize: "12px", blockSize: "12px", ...shorthands.borderRadius("50%"), backgroundColor: tokens.colorNeutralForeground4 },
    "@media (forced-colors: active)": { "::before": { forcedColorAdjust: "none", backgroundColor: "ButtonText" } },
  },
  dotActive: {
    "::before": { backgroundColor: tokens.colorBrandStroke1 },
    "@media (forced-colors: active)": { "::before": { backgroundColor: "Highlight" } },
  },
  flow: { display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(24px, 18%) minmax(0, 1fr)", alignItems: "center", gap: tokens.spacingHorizontalS, textAlign: "center" },
  chart: { display: "block", width: "100%", maxInlineSize: "26rem", marginInline: "auto", color: tokens.colorBrandForeground2 },
  sr: { position: "absolute", inlineSize: "1px", blockSize: "1px", overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" },
});

function useMedia(query: string) {
  const subscribe = useCallback((update: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

function cancel(run: Run) {
  cancelAnimationFrame(run.frame);
  run.animations.forEach(animation => animation.cancel());
}

function usePlayback(reduced: boolean, restoreFocus: () => void) {
  const current = useRef<Run | undefined>(undefined);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState("初期状態を表示しています。");
  const stop = useCallback((commit = true) => {
    const run = current.current;
    if (!run) return false;
    current.current = undefined;
    cancel(run);
    if (commit) run.render?.(1);
    restoreFocus();
    setPlaying(false);
    return true;
  }, [restoreFocus]);

  useEffect(() => () => {
    if (current.current) cancel(current.current);
    current.current = undefined;
  }, []);

  useEffect(() => {
    if (reduced && stop()) setStatus("再生を停止し、確定状態を表示しました。");
  }, [reduced, stop]);

  function play(marks: Mark[], { render, scroller, result = "再生が終了しました。" }: PlayOptions = {}) {
    stop();
    if (reduced || marks.length === 0) {
      render?.(1);
      setStatus(reduced ? "動きなしで確定状態を表示しています。" : result);
      return;
    }
    const animations = marks.map(({ node, frames, ms = normal, delay = 0, curve = easing, iterations = 1 }) =>
      node.animate(frames, { duration: ms, delay, easing: curve, iterations, fill: "both" }),
    );
    const run = { animations, render, scroller, frame: 0 };
    current.current = run;
    if (render) {
      const tick = () => {
        if (current.current !== run) return;
        render(animations[0].effect?.getComputedTiming().progress ?? 0);
        run.frame = requestAnimationFrame(tick);
      };
      render(0);
      run.frame = requestAnimationFrame(tick);
    }
    setPlaying(true);
    setStatus("再生中。");
    void Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (current.current !== run) return;
      stop();
      setStatus(result);
    });
  }

  function interruptScroll(node: HTMLElement) {
    if (current.current?.scroller === node && stop(false)) setStatus("スクロールの再現を停止しました。");
  }

  return { play, stop, playing, status, setStatus, interruptScroll };
}

function MotionExample({ example, still, setStill }: { example: LpMotionId; still: boolean; setStill: (value: boolean) => void }) {
  const styles = useStyles();
  const { dir } = useFluent();
  const root = useRef<HTMLDivElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const stopButton = useRef<HTMLButtonElement>(null);
  const restorePlaybackFocus = useCallback(() => {
    const button = stopButton.current;
    if (button?.ownerDocument.activeElement === button) playButton.current?.focus({ preventScroll: true });
  }, []);
  const id = useId();
  const [, title, description] = lpMotionExamples.find(([name]) => name === example)!;
  const osReduced = useMedia("(prefers-reduced-motion: reduce)");
  const reduced = still || osReduced;
  const playback = usePlayback(reduced, restorePlaybackFocus);
  const [number, setNumber] = useState(1280);
  const [typed, setTyped] = useState(typingText);
  const [align, setAlign] = useState<"left" | "center" | "right">("left");
  const [card, setCard] = useState(-1);
  const [confirmation, setConfirmation] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [faq, setFaq] = useState(-1);
  const [carousel, setCarousel] = useState(0);
  const [page, setPage] = useState(0);
  const [line, setLine] = useState<"arrow" | "chart">("arrow");
  const target = (selector: string) => root.current!.querySelector<HTMLElement>(selector)!;
  const carouselTransform = (index: number) => `translateX(${(dir === "rtl" ? 1 : -1) * index * 100}%)`;

  const updateScroll = useCallback((scroll: HTMLElement) => {
    const distance = scroll.scrollHeight - scroll.clientHeight;
    setScrollPercent(distance > 0 ? Math.round(scroll.scrollTop / distance * 100) : 0);
  }, []);

  useEffect(() => {
    const scroll = root.current?.querySelector<HTMLElement>("[data-scroller]");
    if (!scroll) return;
    const observer = new ResizeObserver(() => updateScroll(scroll));
    observer.observe(scroll);
    return () => observer.disconnect();
  }, [updateScroll]);

  function replayScroll() {
    const scroll = target("[data-scroller]");
    const distance = scroll.scrollHeight - scroll.clientHeight;
    playback.play([{ node: scroll, frames: [], ms: ultraSlow }], {
      scroller: scroll,
      render(value) {
        scroll.scrollTop = Math.round(value * distance);
        updateScroll(scroll);
      },
      result: "下端までスクロールしました。",
    });
  }

  function replayMarquee() {
    const dwell = 1500;
    const interval = slow + dwell;
    const cycle = interval * companies.length;
    const frames: Keyframe[] = [{ transform: "translateX(0%)", offset: 0, easing }];
    companies.forEach((_, index) => {
      const transform = `translateX(${(-100 * (index + 1)) / companies.length}%)`;
      frames.push(
        { transform, offset: (index * interval + slow) / cycle },
        { transform, offset: ((index + 1) * interval) / cycle, easing },
      );
    });
    playback.play([{ node: target("[data-marquee]"), frames, ms: cycle, curve: "linear", iterations: Infinity }]);
  }

  function shine() {
    playback.play([{ node: target("[data-shine]"), ms: ultraSlow,
      frames: [{ insetInlineStart: "-40%" }, { insetInlineStart: "110%" }] }]);
  }

  function toggleFaq(index: number) {
    const next = faq === index ? -1 : index;
    const panels = Array.from(root.current!.querySelectorAll<HTMLElement>("[data-answer]"));
    const marks = panels.flatMap((node, number) => {
      const from = node.getBoundingClientRect().height;
      const to = number === next ? node.firstElementChild!.getBoundingClientRect().height : 0;
      return from === to ? [] : [{ node, frames: [{ blockSize: `${from}px` }, { blockSize: `${to}px` }], ms: slow }];
    });
    setFaq(next);
    playback.play(marks, { result: next < 0 ? "回答を閉じました。" : "回答を表示しています。" });
  }

  function showCarousel(index: number) {
    const next = (index + quotes.length) % quotes.length;
    if (next === carousel) return;
    const node = target("[data-carousel]");
    const from = getComputedStyle(node).transform;
    setCarousel(next);
    playback.play([{ node, frames: [{ transform: from }, { transform: carouselTransform(next) }], ms: slow }], {
      result: `${quotes.length}件中${next + 1}件目を表示しています。`,
    });
  }

  function carouselKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const nextKey = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    showCarousel(carousel + (event.key === nextKey ? 1 : -1));
  }

  function showPage(index: number) {
    if (index === page) return;
    setPage(index);
    playback.play([{ node: target(`[data-page='${index}']`), frames: fade }]);
  }

  function replay() {
    switch (example) {
      case "01":
      case "02":
        playback.play(Array.from(root.current!.querySelectorAll("[data-rise]"), (node, index) => ({
          node, frames: rise, ms: normal * 2, delay: index * fast,
        })));
        break;
      case "03":
        playback.play([{ node: target("[data-parallax]"), ms: slower,
          frames: [{ transform: "translateY(100%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }] }]);
        break;
      case "04":
        playback.play([{ node: target("[data-count]"), frames: [], ms: slower * 2 }], {
          render: value => setNumber(Math.round(1280 * value)),
        });
        break;
      case "05": replayMarquee(); break;
      case "06":
        playback.play(Array.from(root.current!.querySelectorAll("[data-letter]"), (node, index) => ({
          node, ms: normal * 2, delay: (index * fast) / 2,
          frames: [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }],
        })));
        break;
      case "07":
        playback.play([{ node: target("[data-typed]"), frames: [], ms: typingLetters.length * 65, curve: "linear" }], {
          render: value => setTyped(typingLetters.slice(0, Math.floor(value * typingLetters.length)).join("")),
        });
        break;
      case "08": {
        const lowered = { transform: "translateY(0)", boxShadow: tokens.shadow4 };
        playback.play([{ node: target(`[data-lift='${Math.max(card, 0)}']`), ms: ultraSlow,
          frames: [lowered, { transform: "translateY(-25%)", boxShadow: tokens.shadow8 }, lowered] }]);
        break;
      }
      case "09": shine(); break;
      case "10":
      case "11": replayScroll(); break;
      case "12":
        playback.play([{ node: target("[data-photo]"), ms: ultraSlow * 2,
          frames: [{ transform: "scale(1)" }, { transform: "scale(1.12)" }] }]);
        break;
      case "13": toggleFaq(0); break;
      case "14": showCarousel(carousel + 1); break;
      case "15": showPage(1 - page); break;
      case "16": {
        const node = root.current!.querySelector<SVGPathElement>("[data-draw]")!;
        playback.play([{ node, frames: [], ms: slower * 2, curve: "linear" }], {
          // The derivative goes from 4/3 to 2/3 over one run.
          render: time => { node.style.strokeDashoffset = String(1 - (4 * time - time ** 2) / 3); },
        });
        break;
      }
    }
  }

  function reset() {
    playback.stop();
    setNumber(1280);
    setTyped(typingText);
    setCard(-1);
    setConfirmation(false);
    setFaq(-1);
    setCarousel(0);
    setPage(0);
    const scroll = root.current?.querySelector<HTMLElement>("[data-scroller]");
    if (scroll) {
      scroll.scrollTop = 0;
      updateScroll(scroll);
    }
    playback.setStatus("初期状態に戻しました。");
  }

  const photoCredit = "https://unsplash.com/photos/pipes-and-equipment-are-installed-on-a-wall-DHhp30Dn2i8";
  const headingClass = styles.title;
  const paragraphClass = mergeClasses(styles.text, styles.quiet);
  const accent = mergeClasses(styles.panel, styles.accent);
  const lineStroke = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  let scene: ReactNode;
  switch (example) {
    case "01":
      scene = <>
        <h3 className={headingClass}>受付にかかる時間が短くなりました</h3>
        <div className={accent} data-rise>必須項目を最初にそろえ、確認の往復を減らせました。</div>
      </>;
      break;
    case "02":
      scene = <>
        <h3 className={headingClass}>申請から回答まで</h3>
        <div className={styles.tiles}>
          <div className={styles.panel} data-rise><strong>1. 受付</strong><p className={styles.text}>フォームで受け付ける</p></div>
          <div className={styles.panel} data-rise><strong>2. 確認</strong><p className={styles.text}>担当者が内容を確認する</p></div>
          <div className={styles.panel} data-rise><strong>3. 回答</strong><p className={styles.text}>結果を申請者へ送る</p></div>
        </div>
      </>;
      break;
    case "03":
      scene = <>
        <h3 className={headingClass}>導入までの流れ</h3>
        <div className={mergeClasses(styles.tiles, styles.clip)}>
          <div className={styles.panel}><strong>1. 計画する</strong><p className={styles.text}>対象と期限を決めます。</p></div>
          <div className={accent} data-parallax><strong>2. 小さく試す</strong><p className={styles.text}>一つの窓口で始めます。</p></div>
          <div className={styles.panel}><strong>3. 広げる</strong><p className={styles.text}>試行の結果を生かします。</p></div>
        </div>
      </>;
      break;
    case "04":
      scene = <div className={mergeClasses(accent, styles.stack)}>
        <h3 className={headingClass}>導入企業数</h3>
        <div aria-hidden="true"><strong className={styles.metric} data-count>{number.toLocaleString("ja-JP")}</strong> 社</div>
        <span className={styles.sr}>1,280社</span>
      </div>;
      break;
    case "05":
      scene = <div className={mergeClasses(styles.panel, styles.stack)}>
        <h3 className={headingClass}>導入企業</h3>
        <div className={styles.clip}>
          <div className={styles.position} dir="ltr" data-marquee>
            <ul className={styles.logos}>{companies.map(name => <li className={styles.logo} key={name}>{name}</li>)}</ul>
            <ul className={mergeClasses(styles.logos, styles.logoCopy)} aria-hidden="true">
              {companies.map(name => <li className={styles.logo} key={name}>{name}</li>)}
            </ul>
          </div>
        </div>
      </div>;
      break;
    case "06":
      scene = <div className={mergeClasses(styles.panel, styles.stack)}>
        <h3 className={headingClass} aria-label={heading}>
          {Array.from(heading, (character, index) => <span className={styles.letterClip} key={index} aria-hidden="true">
            <span className={styles.letter} data-letter>{character}</span>
          </span>)}
        </h3>
        <p className={paragraphClass}>依頼の入口がそろい、担当者が同じ一覧で対応状況を確認できます。</p>
      </div>;
      break;
    case "07":
      scene = <div className={mergeClasses(accent, styles.stack)}>
        <Field label="文字揃え">
          <Select value={align} onChange={(_, data) => setAlign(data.value as typeof align)}>
            <option value="left">左揃え</option><option value="center">中央揃え</option><option value="right">右揃え</option>
          </Select>
        </Field>
        <h3 className={mergeClasses(headingClass, styles.editor)} style={{ textAlign: align }} aria-label={typingText}>
          <span aria-hidden="true" data-typed>{typed}</span><span aria-hidden="true" className={styles.caret} />
        </h3>
        <p className={styles.text}>受付から回答まで、同じ場所で進められます。</p>
      </div>;
      break;
    case "08":
      scene = <>
        <h3 className={headingClass}>確認する資料を選ぶ</h3>
        <div className={styles.liftGrid}>
          {guides.map(([label], index) => <Button type="button" appearance="transparent" key={label}
            className={styles.lift} data-still={reduced ? "" : undefined} aria-pressed={card === index} aria-controls={`${id}-card`}
            onClick={() => setCard(card === index ? -1 : index)}>
            <span data-lift={index} className={mergeClasses(styles.liftFace, reduced && styles.noTransition, card === index && styles.accent)}>{label}</span>
          </Button>)}
        </div>
        <p id={`${id}-card`} hidden={card < 0} className={mergeClasses(accent, styles.text)}>{card >= 0 && guides[card][1]}</p>
      </>;
      break;
    case "09":
      scene = <div className={mergeClasses(styles.panel, styles.stack)}>
        <h3 className={headingClass}>説明会への申し込み</h3>
        <div><Button type="button" appearance="primary" className={mergeClasses(styles.position, styles.clip)}
          aria-expanded={confirmation} aria-controls={`${id}-confirm`} onClick={() => setConfirmation(!confirmation)}
          onPointerEnter={event => { if (event.pointerType !== "touch" && !reduced) shine(); }}>
          <span className={styles.streak} data-shine aria-hidden="true" />
          <span className={styles.position}>{confirmation ? "確認内容を閉じる" : "申込内容を確認"}</span>
        </Button></div>
        <p id={`${id}-confirm`} hidden={!confirmation} className={mergeClasses(accent, styles.text)}>確認画面 · オンライン説明会、参加者1名。</p>
      </div>;
      break;
    case "10":
    case "11": {
      const reading = example === "11";
      scene = <div className={styles.scroll} data-scroller tabIndex={0} role="region"
        aria-label={reading ? "読了率のスクロール作例" : "固定ヘッダーのスクロール作例"}
        onScroll={event => updateScroll(event.currentTarget)}
        onWheel={event => playback.interruptScroll(event.currentTarget)}
        onPointerDown={event => playback.interruptScroll(event.currentTarget)}
        onKeyDown={event => {
          if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
            playback.interruptScroll(event.currentTarget);
          }
        }}>
        <div className={mergeClasses(styles.sticky, !reading && scrollPercent > 0 && styles.scrolled)}>
          <p className={mergeClasses(styles.text, styles.inset)}>
            <strong>{reading ? "読了率" : "利用ガイド"}</strong>{reading && <span aria-hidden="true"> {scrollPercent}%</span>}
          </p>
          {reading && <div role="progressbar" aria-label="読了率" aria-valuenow={scrollPercent} className={styles.progress}>
            <span className={styles.fill} style={{ inlineSize: `${scrollPercent}%` }} />
          </div>}
        </div>
        {(reading ? paragraphs : steps).map(([label, copy]) => <section key={label} className={mergeClasses(styles.inset, styles.paragraph)}>
          <h3 className={headingClass}>{label}</h3><p className={styles.text}>{copy}</p>
        </section>)}
      </div>;
      break;
    }
    case "12":
      scene = <>
        <h3 className={headingClass}>点検で確認する圧力計</h3>
        <figure className={mergeClasses(styles.text, styles.stack)}>
          <div className={styles.photo}><img className={styles.image} data-photo src={lpMotionPhoto} alt="銀色の配管に取り付けられた丸い圧力計" /></div>
          <figcaption>点検では中央の計器を確認します。 <a href={photoCredit}>写真 Fabian Kleiser</a></figcaption>
        </figure>
      </>;
      break;
    case "13":
      scene = <>
        <h3 className={headingClass}>よくある質問</h3>
        {questions.map(([label, answer], index) => <section className={styles.frame} key={label}>
          <h4 className={styles.text}><Button type="button" appearance="subtle" className={styles.faqButton}
            icon={faq === index ? <ChevronUp20Regular aria-hidden="true" /> : <ChevronDown20Regular aria-hidden="true" />}
            iconPosition="after"
            aria-expanded={faq === index} aria-controls={`${id}-answer-${index}`} onClick={() => toggleFaq(index)}>
            {label}
          </Button></h4>
          <div className={styles.answer} data-answer id={`${id}-answer-${index}`} aria-hidden={faq !== index}>
            <p className={mergeClasses(styles.text, styles.inset)}>{answer}</p>
          </div>
        </section>)}
      </>;
      break;
    case "14": {
      const PreviousIcon = dir === "rtl" ? ChevronRight20Regular : ChevronLeft20Regular;
      const NextIcon = dir === "rtl" ? ChevronLeft20Regular : ChevronRight20Regular;
      scene = <>
        <h3 className={headingClass}>利用者の声</h3>
        <div className={styles.stack} role="group" aria-label="利用者の声の切り替え" onKeyDown={carouselKeys}>
          <div className={styles.clip}>
            <div id={`${id}-carousel`} className={styles.carousel} data-carousel style={{ transform: carouselTransform(carousel) }}>
              {quotes.map(([quote, author], index) => <blockquote key={author} aria-hidden={index !== carousel}
                className={mergeClasses(styles.panel, styles.quote, styles.text)}>
                <p className={styles.text}>「{quote}」</p><cite>{author}</cite>
              </blockquote>)}
            </div>
          </div>
          <div className={styles.dots} role="group" aria-label="表示する事例">
            {quotes.map(([, author], index) => <Button type="button" key={author} appearance="transparent"
              className={mergeClasses(styles.dot, carousel === index && styles.dotActive)} aria-label={`事例${index + 1}を表示`}
              aria-current={carousel === index ? true : undefined} aria-controls={`${id}-carousel`} onClick={() => showCarousel(index)} />)}
          </div>
          <div className={styles.actions}>
            <Button type="button" icon={<PreviousIcon aria-hidden="true" />} onClick={() => showCarousel(carousel - 1)}>前の事例</Button>
            <Button type="button" icon={<NextIcon aria-hidden="true" />} iconPosition="after" onClick={() => showCarousel(carousel + 1)}>次の事例</Button>
            <span>{carousel + 1} / {quotes.length}</span>
          </div>
        </div>
      </>;
      break;
    }
    case "15":
      scene = <>
        <div className={styles.actions} role="group" aria-label="プレビュー内のページ">
          {["概要", "導入手順"].map((label, index) => <Button type="button" key={label}
            appearance={page === index ? "primary" : "secondary"} aria-pressed={page === index}
            aria-controls={`${id}-page-${index}`} onClick={() => showPage(index)}>{label}</Button>)}
        </div>
        <section className={styles.panel} data-page="0" hidden={page !== 0} id={`${id}-page-0`}>
          <h3 className={headingClass}>受付をまとめる</h3><p className={paragraphClass}>依頼の窓口をそろえ、回答までの状況を共有します。</p>
        </section>
        <section className={styles.panel} data-page="1" hidden={page !== 1} id={`${id}-page-1`}>
          <h3 className={headingClass}>一つの窓口から試す</h3><p className={paragraphClass}>試行する部署を決め、フォームを公開して受付を始めます。</p>
        </section>
      </>;
      break;
    case "16":
      scene = <>
        <Field label="描画する対象">
          <Select value={line} onChange={(_, data) => { playback.stop(); setLine(data.value as typeof line); }}>
            <option value="arrow">矢印</option><option value="chart">折れ線グラフ</option>
          </Select>
        </Field>
        {line === "arrow" ? <div className={styles.flow} key="arrow">
          <div className={styles.panel}>依頼を受付</div>
          <svg className={styles.chart} viewBox="0 0 110 32" role="img" aria-label="受付から通知への矢印">
            <path {...lineStroke} d="M5 16H105L95 7L105 16L95 25" strokeWidth="2.5" strokeDasharray="1 1" pathLength="1" data-draw />
          </svg>
          <div className={accent}>担当者に通知</div>
        </div> : <figure className={mergeClasses(styles.text, styles.stack)} key="chart">
          <svg className={styles.chart} viewBox="0 0 300 115" role="img" aria-label="月ごとの受付件数は全体として増加しています">
            <path d="M22 12V94H286" fill="none" stroke={tokens.colorNeutralStrokeAccessible} vectorEffect="non-scaling-stroke" />
            <path {...lineStroke} d="M22 94L86 67L150 73L214 30L280 17" strokeWidth="2.5" strokeDasharray="1 1" pathLength="1" data-draw />
          </svg>
          <figcaption>月ごとの受付件数の推移</figcaption>
        </figure>}
      </>;
      break;
  }

  const replaysScroll = example === "10" || example === "11";
  const showStill = reduced && !replaysScroll;
  const playLabel = replaysScroll ? "スクロールを再現" : showStill ? "静止状態を表示" : "再生";
  return <div className={mergeClasses(styles.frame, styles.root, reduced && styles.reduced)} ref={root} data-lp-example={example}>
    <header className={mergeClasses(styles.controls, styles.stack)}>
      <h2 className={headingClass}>{example} {title}</h2>
      <p className={paragraphClass}>{description}</p>
      <div className={styles.actions}>
        <Button type="button" appearance="primary" ref={playButton}
          icon={showStill ? <Eye20Regular aria-hidden="true" /> : <Play20Regular aria-hidden="true" />} onClick={replay}>{playLabel}</Button>
        <Button type="button" ref={stopButton} icon={<Stop20Regular aria-hidden="true" />} disabled={!playback.playing} onClick={() => {
          if (playback.stop()) {
            playback.setStatus("再生を停止し、確定状態を表示しました。");
          }
        }}>停止</Button>
        <Button type="button" icon={<ArrowCounterclockwise20Regular aria-hidden="true" />} onClick={reset}>初期状態に戻す</Button>
        <Checkbox checked={reduced} disabled={osReduced} label={osReduced ? "動きなし（OS の設定）" : "動きなし"}
          onChange={(_, data) => setStill(data.checked === true)} />
      </div>
      <p className={mergeClasses(paragraphClass, styles.status)} role="status" aria-atomic="true">{playback.status}</p>
    </header>
    <div className={styles.stage}>
      <article className={mergeClasses(styles.scene, styles.stack, example === "13" && styles.alignStart)}>{scene}</article>
    </div>
  </div>;
}

export function LpMotionExample({ example }: { example: LpMotionId }) {
  const [still, setStill] = useState(false);
  return <MotionExample key={example} example={example} still={still} setStill={setStill} />;
}

export function LpMotionPatterns() {
  const styles = useStyles();
  const [example, setExample] = useState<LpMotionId>("01");
  const [theme, setTheme] = useState<"system" | "light" | "dark">("system");
  const systemDark = useMedia("(prefers-color-scheme: dark)");
  const dark = theme === "dark" || (theme === "system" && systemDark);
  return <FluentProvider theme={dark ? webDarkTheme : webLightTheme} style={{ colorScheme: dark ? "dark" : "light" }}>
    <main className={mergeClasses(styles.gallery, styles.stack)}>
      <h1 className={styles.title}>LPの動きを資料に使う</h1>
      <div className={styles.actions}>
        <Field label="作例" className={styles.choices}>
          <Select value={example} onChange={(_, data) => setExample(data.value as LpMotionId)}>
            {lpMotionExamples.map(([id, title]) => <option key={id} value={id}>{id} {title}</option>)}
          </Select>
        </Field>
        <Field label="テーマ" className={styles.choices}>
          <Select value={theme} onChange={(_, data) => setTheme(data.value as typeof theme)}>
            <option value="system">システム</option><option value="light">ライト</option><option value="dark">ダーク</option>
          </Select>
        </Field>
      </div>
      <LpMotionExample example={example} />
    </main>
  </FluentProvider>;
}
