"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button, Checkbox, Select, makeStyles, mergeClasses, tokens } from "@fluentui/react-components";
import {
  dragMotionExamples,
  initialDragMotionView,
  mountDragMotion,
  type DragMotionPhase,
} from "./drag-motion-controller";
import "./drag-motion.css";

const useStyles = makeStyles({
  gallery: {
    color: tokens.colorNeutralForeground1,
    backgroundColor: tokens.colorNeutralBackground3,
    fontFamily: tokens.fontFamilyBase,
  },
});

const phases: readonly [DragMotionPhase, string][] = [
  ["start", "開始前"],
  ["middle", "操作中"],
  ["end", "操作後"],
];
const formatNumber = (index: number) => String(index + 1).padStart(2, "0");

export interface DragMotionGalleryProps {
  /** 作例の番号。1〜16。 */
  initialExample?: number;
}

export function DragMotionGallery({ initialExample = 1 }: DragMotionGalleryProps) {
  const styles = useStyles();
  const titleId = useId();
  const exampleId = useId();
  const selectedExample = useRef(Number.isInteger(initialExample) && initialExample >= 1 &&
    initialExample <= dragMotionExamples.length ? initialExample - 1 : 0);
  const [view, setView] = useState({ ...initialDragMotionView, current: selectedExample.current });
  const [still, setStill] = useState(false);
  const stillEnabled = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const stopButton = useRef<HTMLButtonElement>(null);
  const controller = useRef<ReturnType<typeof mountDragMotion> | null>(null);

  useEffect(() => {
    const canvas = stage.current;
    const controls = actions.current;
    if (!canvas || !controls) return;
    const gallery = mountDragMotion(canvas, controls, next => {
      selectedExample.current = next.current;
      // Restore focus before React disables the Stop button.
      if (!next.playing && canvas.ownerDocument.activeElement === stopButton.current) {
        playButton.current?.focus();
      }
      setView(next);
    });
    controller.current = gallery;
    gallery.setStill(stillEnabled.current);
    gallery.activate(selectedExample.current);
    return () => {
      controller.current = null;
      gallery.dispose();
    };
  }, []);

  const example = dragMotionExamples[view.current];
  const selectExample = (index: number) => controller.current?.activate(index);

  return (
    <section className={mergeClasses("fluent-drag-motion", styles.gallery)} lang="ja" aria-labelledby={titleId}>
      <div className="drag-frame">
        <header className="intro">
          <h2 id={titleId}>ドラッグ操作の16作例</h2>
          <p>作例を選んで再生するか、自分でドラッグして挙動を確かめられます。</p>
        </header>
        <div className="layout">
          <nav className="catalog" aria-label="作例一覧">
            <ol>
              {dragMotionExamples.map(({ title }, index) => (
                <li key={title}>
                  <Button
                    appearance="subtle"
                    className="drag-nav-button"
                    aria-current={view.current === index ? true : undefined}
                    onClick={() => selectExample(index)}
                  >
                    <span>{formatNumber(index)}</span>{title}
                  </Button>
                </li>
              ))}
            </ol>
          </nav>
          <div className="drag-detail">
            <label className="mobile-picker">
              作例
              <Select value={String(view.current)} onChange={(_, data) => selectExample(Number(data.value))}>
                {dragMotionExamples.map(({ title }, index) => (
                  <option key={title} value={index}>{formatNumber(index)} {title}</option>
                ))}
              </Select>
            </label>
            <section className="player" aria-labelledby={exampleId}>
              <header className="player-head">
                <div>
                  <div className="drag-position">{formatNumber(view.current)} / {dragMotionExamples.length}</div>
                  <h3 id={exampleId} className="drag-example-title">{example.title}</h3>
                </div>
                <div className="transport">
                  <Checkbox
                    label="動きなし"
                    checked={still}
                    onChange={(_, data) => {
                      const checked = data.checked === true;
                      stillEnabled.current = checked;
                      setStill(checked);
                      controller.current?.setStill(checked);
                    }}
                  />
                  <Button ref={playButton} appearance="primary" onClick={() => void controller.current?.play()}>
                    {view.playing ? "最初から再生" : "再生"}
                  </Button>
                  <Button ref={stopButton} disabled={!view.playing} onClick={() => controller.current?.stop()}>
                    停止
                  </Button>
                </div>
              </header>
              <p className="drag-description">{example.description}</p>
              <div className="phase" role="group" aria-label="表示する段階">
                {phases.map(([phase, label]) => (
                  <Button
                    key={phase}
                    appearance="subtle"
                    aria-pressed={view.phase === phase}
                    data-phase={phase}
                    onClick={() => controller.current?.showPhase(phase)}
                  >{label}</Button>
                ))}
              </div>
              {/* The pointer and animation controller owns only these two DOM containers. */}
              <div ref={stage} data-drag-stage tabIndex={-1} role="region" aria-label="操作プレビュー" />
              <div ref={actions} className="actions" role="group" aria-label="ドラッグ以外の操作" />
              <p className="drag-status" role="status" aria-atomic="true">{view.status}</p>
              <div className="pager">
                <Button disabled={view.current === 0} onClick={() => selectExample(view.current - 1)}>前の作例</Button>
                <Button disabled={view.current === dragMotionExamples.length - 1}
                  onClick={() => selectExample(view.current + 1)}>次の作例</Button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
