// Fluent UI design tokens are supplied by the enclosing FluentProvider.
export type DragMotionPhase = "start" | "middle" | "end";
export interface DragMotionView {
  current: number;
  phase: DragMotionPhase;
  playing: boolean;
  status: string;
}

export const initialDragMotionView: DragMotionView = {
  current: 0,
  phase: "start",
  playing: false,
  status: "開始前の状態です。",
};

type Effect = "move" | "lift" | "insert" | "snap" | "file" | "return" | "bundle" |
  "autoscroll" | "resize" | "range" | "trash" | "momentum" | "group" | "swap";
type Example = {
  title: string;
  description: string;
  from: string;
  to?: string;
  effect: Effect;
  middle: string;
  build: () => string;
  controls: () => string;
};
type Point = {x: number; y: number};
type Gesture = {
  example: Example;
  source: HTMLElement;
  point: Point;
  start: Point;
  bounds: DOMRect;
  previousPhase: DragMotionPhase;
  target: HTMLElement | null;
  velocity: number;
  movedAt: number;
  initialSize?: DOMRect;
  initialSelection?: HTMLButtonElement[];
  rectangle?: HTMLDivElement;
  count?: number;
  startScroll?: number;
  ghost?: HTMLDivElement;
  members?: HTMLElement[];
  stackWidth?: number;
  offset?: Point;
  groupTimer?: number;
};
type PointerSession = {id: number; source: HTMLElement; start: Point; gesture?: Gesture};
type Playback = {controller: AbortController; gesture?: Gesture};
type CommitOptions = {settle?: boolean; offset?: Point; members?: HTMLElement[]};

/* Fluent System Icons, @fluentui/svg-icons 1.1.345 (16 px Regular).
 * https://github.com/microsoft/fluentui-system-icons
 * MIT License
 * Copyright (c) 2020 Microsoft Corporation
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
const icons = {
  grip: 'M6 5a1 1 0 1 0 0-2 1 1 0 0 0 0 2m0 4a1 1 0 1 0 0-2 1 1 0 0 0 0 2m1 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0m3-7a1 1 0 1 0 0-2 1 1 0 0 0 0 2m1 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0m-1 5a1 1 0 1 0 0-2 1 1 0 0 0 0 2', // re_order_dots_vertical_16_regular.svg
  file: 'M5 1a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h6a2 2 0 0 0 2-2V5.41c0-.4-.16-.78-.44-1.06L9.65 1.44A1.5 1.5 0 0 0 8.59 1zM4 3a1 1 0 0 1 1-1h3v2.5C8 5.33 8.67 6 9.5 6H12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm7.8 2H9.5a.5.5 0 0 1-.5-.5V2.2z', // document_16_regular.svg
  calendar: 'M5.25 9a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5M6 10.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0M8 9a.75.75 0 1 0 0-1.5A.75.75 0 0 0 8 9m.75 1.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0m2-1.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5M14 4.5A2.5 2.5 0 0 0 11.5 2h-7A2.5 2.5 0 0 0 2 4.5v7A2.5 2.5 0 0 0 4.5 14h7a2.5 2.5 0 0 0 2.5-2.5zM3 6h10v5.5c0 .83-.67 1.5-1.5 1.5h-7A1.5 1.5 0 0 1 3 11.5zm1.5-3h7c.83 0 1.5.67 1.5 1.5V5H3v-.5C3 3.67 3.67 3 4.5 3', // calendar_16_regular.svg
  upload: 'M3.5 2a.5.5 0 0 0 0 1h9a.5.5 0 0 0 0-1zm4.85 2.15a.5.5 0 0 0-.7 0l-3.5 3.5a.5.5 0 1 0 .7.7L7.5 5.71v7.79a.5.5 0 0 0 1 0V5.7l2.65 2.65a.5.5 0 0 0 .7-.7z', // arrow_upload_16_regular.svg
  trash: 'M7 3h2a1 1 0 0 0-2 0M6 3a2 2 0 1 1 4 0h4a.5.5 0 0 1 0 1h-.56l-1.2 8.84A2.5 2.5 0 0 1 9.74 15h-3.5a2.5 2.5 0 0 1-2.48-2.16L2.57 4H2a.5.5 0 0 1 0-1zm1 3.5a.5.5 0 0 0-1 0v5a.5.5 0 0 0 1 0zM9.5 6c.28 0 .5.22.5.5v5a.5.5 0 0 1-1 0v-5c0-.28.22-.5.5-.5m-4.74 6.7c.1.75.74 1.3 1.49 1.3h3.5a1.5 1.5 0 0 0 1.5-1.3L12.42 4H3.57z', // delete_16_regular.svg
  photo: 'M11.5 5.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0M2 4.5A2.5 2.5 0 0 1 4.5 2h7A2.5 2.5 0 0 1 14 4.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 2 11.5zM4.5 3C3.67 3 3 3.67 3 4.5v7q0 .35.15.65L6.8 8.49a1.7 1.7 0 0 1 2.4 0l3.65 3.66q.15-.3.15-.65v-7c0-.83-.67-1.5-1.5-1.5zm7.65 9.85L8.5 9.2a.7.7 0 0 0-1 0l-3.65 3.65q.3.15.65.15h7q.35 0 .65-.15', // image_16_regular.svg
  checkmark: 'M13.86 3.66a.5.5 0 0 1-.02.7l-7.93 7.48a.6.6 0 0 1-.84-.02L2.4 9.1a.5.5 0 0 1 .72-.7l2.4 2.44 7.65-7.2a.5.5 0 0 1 .7.02', // checkmark_16_regular.svg
};
const icon = (name: keyof typeof icons) => `<span class="icon" aria-hidden="true"><svg viewBox="0 0 16 16" fill="currentColor" focusable="false"><path d="${icons[name]}"></path></svg></span>`;
const card = (id: string, label: string, { detail = "", symbol = "grip", attributes = "" }: {detail?: string; symbol?: keyof typeof icons; attributes?: string} = {}) =>
  `<div class="item" data-item="${id}" data-grab="${id}" ${attributes}>
      ${icon(symbol)}<span class="text"><strong>${label}</strong>${detail ? `<small>${detail}</small>` : ""}</span>
    </div>`;
const box = (id: string, label: string, content = "", classes = "", empty = "空き") =>
  `<div class="target ${classes}" data-drop="${id}" data-name="${label}">
      <span class="label">${label}</span><div data-seat data-empty="${empty}">${content}</div>
    </div>`;
const insert = (id: string, name: string) => `<div class="insert" data-drop="${id}" data-name="${name}" aria-hidden="true"></div>`;
const action = (label: string, value = "apply", target = "") =>
  `<button type="button" data-action="${value}" data-to="${target}">${label}</button>`;
const destination = (label: string, options: readonly (readonly [string, string])[]) =>
  `<label>${label}<select data-destination>${options.map(([id, text]) =>
    `<option value="${id}">${text}</option>`).join("")}</select></label>${action("移動") }`;
const scene = (content: string, narrow = false) => `<div class="scene${narrow ? " narrow" : ""}">${content}</div>`;
const scrollRows = (prefix: string, drop = false) => Array.from({length: 14}, (_, index) => {
  const number = index + 1;
  const label = `${prefix} ${String(number).padStart(2, "0")}`;
  return `<div class="scroll-row" ${drop ? `data-drop="row-${number}" data-name="${label}"` : ""}>${label}</div>`;
}).join("");

export const dragMotionExamples: readonly Example[] = [
  {
    title: "カンバンボード",
    description: "「点検写真を確認」を隣の列へドラッグし、タスクの状態を変えます。",
    from: "task", to: "doing", effect: "move",
    middle: "移動先を表示中。ここで離すと状態が「進行中」に変わります。",
    build: () => scene(`<div class="columns">
      ${box("todo", "未着手", card("task", "点検写真を確認", {detail:"設備点検"}), "lane", "タスクなし")}
      ${box("doing", "進行中", "", "lane", "ここに移動")}
    </div>`),
    controls: () => action("進行中へ移動", "apply", "doing") + action("未着手へ移動", "apply", "todo")
  },
  {
    title: "持ち上げ",
    description: "カードをつかむと影が強くなり、運んでいる対象が分かります。",
    from: "lift-card", to: "lift-zone", effect: "lift",
    middle: "カードを持ち上げています。影と枠が持ち上げの目印です。",
    build: () => scene(box("lift-zone", "点検リスト", card("lift-card", "5階の設備を確認"), "lane"), true),
    controls: () => action("持ち上げる", "lift") + action("下ろす", "rest")
  },
  {
    title: "プレースホルダー",
    description: "ファイルを運んでいる間、元の場所に点線の枠を残します。",
    from: "note", to: "review", effect: "move",
    middle: "点線が移動元です。移動元とドロップ先を同じアクセント色で示します。",
    build: () => scene(`<div class="pair">
      ${box("draft", "下書き", card("note", "点検メモ", {symbol:"file", attributes:"data-placeholder"}), "lane")}
      ${box("review", "レビュー待ち", "", "lane", "ここに移動")}
    </div>`),
    controls: () => action("レビュー待ちへ移動", "apply", "review") + action("下書きへ戻す", "apply", "draft")
  },
  {
    title: "挿入位置の線",
    description: "「月次報告」を行の間へ移動します。入る位置に線が出ます。",
    from: "report", to: "before-b", effect: "insert",
    middle: "挿入位置は「設備一覧」と「改善提案」の間です。",
    build: () => scene(`<div class="panel reorder-list">
      <div class="reorder-row">${insert("before-a", "設備一覧の前")}<div class="item">設備一覧</div></div>
      <div class="reorder-row">${insert("before-b", "改善提案の前")}<div class="item">改善提案</div></div>
      <div class="reorder-row">${card("report", "月次報告")}</div>
      ${insert("last", "一覧の末尾")}
    </div>`, true),
    controls: () => destination("挿入先", [["before-b", "改善提案の前"], ["before-a", "設備一覧の前"], ["last", "一覧の末尾"]])
  },
  {
    title: "スナップ",
    description: "カードをグリッドの中で自由に動かせます。離すと最も近いセルの中央にそろいます。",
    from: "grid-card", to: "cell-6", effect: "snap",
    middle: "ポインターに追従するカードと、離したときに吸着する最寄りのセルを表示しています。",
    build: () => scene(`<div class="snap-grid">${Array.from({length:9}, (_, index) =>
      `<div class="target cell" data-drop="cell-${index + 1}" data-name="マス ${index + 1}">
        <div data-seat data-empty="${index + 1}">${index === 0 ? card("grid-card", "メモ", {attributes:"data-grid-card"}) : ""}</div>
      </div>`).join("")}</div>`, true),
    controls: () => destination("移動先", [6, 1, 2, 3, 4, 5, 7, 8, 9].map(number => [`cell-${number}`, `マス ${number}`]))
  },
  {
    title: "ドロップゾーン",
    description: "「修理依頼」を受付枠に重ねると、置ける範囲を枠とラベルで示します。",
    from: "repair", to: "intake", effect: "move",
    middle: "「受付」にドロップできます。実際の受付範囲だけを強調しています。",
    build: () => scene(`<div class="pair">
      ${box("outbox", "未提出", card("repair", "修理依頼"), "lane")}
      <div class="target drop-box" data-drop="intake" data-name="受付">
        <strong class="label">受付</strong><div data-seat data-empty="この枠にドロップ"></div>
        <span class="drop-note" data-drop-hint hidden>ここに置けます</span>
      </div>
    </div>`),
    controls: () => action("受付へ移動", "apply", "intake") + action("未提出へ戻す", "apply", "outbox")
  },
  {
    title: "ファイルドロップ",
    description: "ファイルをアップロード枠にドロップすると、一覧の先頭に追加します。",
    from: "sample-file", to: "file-zone", effect: "file",
    middle: "ファイルを受け付けるアップロード枠を強調しています。",
    build: () => scene(`<div class="file-demo">
      ${card("sample-file", "点検写真.jpg", {detail:"見本ファイル", symbol:"file"})}
      <div class="target drop-box file-drop" data-drop="file-zone" data-name="アップロード枠">
        ${icon("upload")}<strong class="label">ファイルをここにドロップ</strong>
        ${action("ファイルを選ぶ", "choose-file")}
      </div>
      <div class="panel"><strong class="label">ファイル一覧</strong>
        <div class="stack" data-files><div class="item">設備一覧.pdf</div></div>
      </div>
    </div>`, true),
    controls: () => action("見本を追加") + '<input type="file" data-file-picker multiple hidden>'
  },
  {
    title: "元の位置へ戻る",
    description: "「点検メモ」を置けない場所で離すと、元の位置に戻ります。",
    from: "return-card", to: "invalid", effect: "return",
    middle: "この範囲には置けません。離すと元の位置に戻ります。",
    build: () => scene(`<div class="pair">
      ${box("return-seat", "元の場所", card("return-card", "点検メモ"), "lane")}
      <div class="target invalid" data-drop="invalid" data-name="ドロップできない範囲">
        <strong class="label">ドロップできない範囲</strong><span class="drop-note">移動は取り消されます</span>
      </div>
    </div>`),
    controls: () => action("無効なドロップを試す")
  },
  {
    title: "複数選択の移動",
    description: "チェックを付けた項目のどれかをつかむと、選んだ矩形が重なって一緒に動きます。",
    from: "bundle-0", to: "bundle-zone", effect: "bundle",
    middle: "チェックした項目を重ね、ひとまとめにして運んでいます。",
    build: () => scene(`<div class="pair">
      <div class="panel stack"><strong>点検写真</strong>
        <div data-checks class="stack">${["入口", "機械室", "屋上", "倉庫"].map((name, index) =>
          `<div class="item check-item" data-grab="bundle-${index}">
            <span class="member-checkbox"><input type="checkbox" data-member aria-label="${name}" ${index < 3 ? "checked" : ""}>${icon("checkmark")}</span>
            <span data-member-title>${name}</span></div>`).join("")}</div>
      </div>
      ${box("bundle-zone", "報告に含める", "", "drop-box", "選んだ項目をここに移動")}
    </div>`),
    controls: () => action("選択項目を移動")
  },
  {
    title: "自動スクロール",
    description: "「臨時点検」を持ったまま一覧の下端または上端に近づけると、一覧がスクロールします。",
    from: "auto-card", to: "row-14", effect: "autoscroll",
    middle: "一覧の下端に近づくと下へスクロールします。",
    build: () => scene(`<div class="scroll-source">${card("auto-card", "臨時点検")}</div>
      <div class="scroll-box" data-scroll tabindex="0" aria-label="点検一覧">${scrollRows("点検", true)}</div>`, true),
    controls: () => destination("挿入先", Array.from({length:14}, (_, i) => {
      const number = 14 - i;
      return [`row-${number}`, `点検 ${String(number).padStart(2, "0")}の前`];
    }))
  },
  {
    title: "リサイズハンドル",
    description: "プレビューの右下をドラッグし、幅と高さを変えます。",
    from: "resize", effect: "resize",
    middle: "右下のハンドルを引いて、幅と高さを変更しています。",
    build: () => scene(`<div class="resize-bed" data-resize-bed>
      <div class="panel resizable" data-size-panel>
        <strong class="label">写真プレビュー</strong><span class="drop-note" data-size></span>
        <span class="resize-handle" data-grab="resize" aria-hidden="true"></span>
      </div>
    </div>`, true),
    controls: () => action("大きくする", "larger") + action("小さくする", "smaller")
  },
  {
    title: "範囲選択",
    description: "空いている位置からドラッグで囲み、囲みに触れた項目をまとめて選択します。",
    from: "range", effect: "range",
    middle: "点線の囲みに触れた項目にチェックが付きます。",
    build: () => scene(`<div class="marquee" data-grab="range" role="group" aria-label="範囲選択エリア">
      <div class="tiles">${["入口", "機械室", "屋上", "倉庫", "通路", "外壁"].map(name =>
        `<button type="button" class="tile" data-tile aria-pressed="false">${icon("checkmark")}${name}</button>`).join("")}</div>
    </div>`, true),
    controls: () => action("すべて選択", "select-all") + action("選択を解除", "clear-selection")
  },
  {
    title: "ドラッグで削除",
    description: "「古い点検メモ」をゴミ箱にドロップします。削除後は元に戻せます。",
    from: "trash-card", to: "trash", effect: "trash",
    middle: "ゴミ箱に重なっています。ここで離すと見本を削除します。",
    build: () => scene(`<div class="pair">
      ${box("trash-origin", "点検メモ", card("trash-card", "古い点検メモ", {symbol:"file"}), "lane", "メモなし")}
      <div class="target danger drop-box" data-drop="trash" data-name="ゴミ箱">
        <strong class="label">${icon("trash")} ゴミ箱</strong><span class="drop-note">ここで離すと削除</span>
      </div>
    </div>`),
    controls: () => action("削除") + '<button type="button" data-action="undo" disabled>元に戻す</button>'
  },
  {
    title: "慣性スクロール",
    description: "一覧をはじくと、手を離した後に少しだけ進んでから止まります。",
    from: "momentum", effect: "momentum",
    middle: "一覧がポインターに追従しています。通常表示では、離すと短く減速します。",
    build: () => scene(`<div class="scroll-box momentum" data-scroll data-grab="momentum" tabindex="0" aria-label="資料一覧">
      ${scrollRows("点検資料")}
    </div>`, true),
    controls: () => action("上へスクロール", "scroll-up") + action("下へスクロール", "scroll-down")
  },
  {
    title: "グループ化",
    description: "「予定」のアイコンを「メモ」に重ねて少し待つと、自動でフォルダーができます。",
    from: "calendar-app", to: "group", effect: "group",
    middle: "「メモ」に重なっています。この位置で待つとフォルダーができます。",
    build: () => scene(`<div class="app-grid">
      <div class="app-slot" data-drop="group-origin"><div data-seat>
        <div class="app-tile" data-grab="calendar-app">
          <span class="app-icon">${icon("calendar")}</span><strong>予定</strong>
        </div>
      </div></div>
      <div class="app-slot" data-drop="group" data-name="仕事フォルダー">
        <div data-seat>
          <div class="app-tile" data-group-app>
            <span class="app-icon">${icon("file")}</span><strong>メモ</strong>
          </div>
          <div class="app-tile" data-folder hidden>
            <span class="app-icon folder-icons">${icon("calendar")}${icon("file")}</span><strong>仕事</strong>
          </div>
        </div>
      </div>
    </div>`, true),
    controls: () => action("予定とメモをまとめる") + action("グループを解除", "ungroup")
  },
  {
    title: "入れ替え",
    description: "写真をもう一方の枠へドラッグし、2枚の位置を交換します。",
    from: "left-photo", to: "right-seat", effect: "swap",
    middle: "ここで離すと、写真は2枚の位置を交換します。",
    build: () => scene(`<div class="pair photo">
      ${box("left-seat", "左", card("left-photo", "海辺の写真", {symbol:"photo"}), "lane")}
      ${box("right-seat", "右", card("right-photo", "山道の写真", {symbol:"photo"}), "lane")}
    </div>`),
    controls: () => action("2枚を入れ替える")
  }
];

export function mountDragMotion(
  stage: HTMLElement,
  controls: HTMLElement,
  onViewChange: (view: DragMotionView) => void,
) {
  const doc = stage.ownerDocument;
  const root = stage.closest<HTMLElement>(".fluent-drag-motion")!;
  const view = doc.defaultView!;
  const lifetime = new AbortController();
  const listener = {signal:lifetime.signal};
  const reducedMotion = view.matchMedia("(prefers-reduced-motion: reduce)");
  const state: DragMotionView = {...initialDragMotionView};
  let still = false;
  let playback: Playback | undefined;
  let pointer: PointerSession | undefined;
  let frozen: Gesture | undefined;
  let dragFrame = 0;
  let inertia: AbortController | undefined;
  let suppressClick = false;
  const endings = new Set<{animation: Animation; cleanup: () => void}>();

  const currentExample = () => dragMotionExamples[state.current];
  const motionOff = () => still || reducedMotion.matches;
  const publish = () => {
    if (!lifetime.signal.aborted) onViewChange({...state});
  };
  const status = (text: string) => { state.status = text; publish(); };
  // Demo markup is replaced only when a scene is reset or another example is selected.
  const inside = <T extends HTMLElement = HTMLElement>(selector: string) => stage.querySelector<T>(selector)!;
  const control = <T extends HTMLElement = HTMLElement>(selector: string) => controls.querySelector<T>(selector)!;
  const item = (id: string) => inside(`[data-grab="${id}"]`);
  const spot = (id?: string) => stage.querySelector<HTMLElement>(`[data-drop="${id ?? ""}"]`);
  const seat = (id: string) => spot(id)!.querySelector<HTMLElement>("[data-seat]")!;
  const scrollBox = () => inside("[data-scroll]");
  const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
  const pointAt = (rect: DOMRect, x = .5, y = .5): Point => ({x:rect.left + rect.width*x, y:rect.top + rect.height*y});
  const center = (element: Element) => pointAt(element.getBoundingClientRect());
  const pointFrom = (event: PointerEvent): Point => ({x:event.clientX, y:event.clientY});
  const token = (name: string) => view.getComputedStyle(stage).getPropertyValue(`--${name}`).trim();
  const duration = (name: string) => Number.parseFloat(token(name));

  function phase(name: DragMotionPhase) {
    stage.dataset.phase = name;
    state.phase = name;
    publish();
  }

  function transport(playing: boolean) {
    state.playing = playing;
    publish();
  }

  function renderStart() {
    const example = currentExample();
    stage.innerHTML = example.build();
    controls.innerHTML = example.controls();
    if (example.effect === "resize") describeSize();
    phase("start");
    status("開始前の状態です。");
  }

  function describeSize() {
    const rect = inside("[data-size-panel]").getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    inside("[data-size]").textContent = `${width} × ${height} px`;
    return `幅 ${width} px、高さ ${height} px`;
  }

  function sizePanel(width: number, height: number) {
    const panel = inside("[data-size-panel]");
    const bed = inside("[data-resize-bed]");
    panel.style.width = `${clamp(width, 108, bed.clientWidth - 20)}px`;
    panel.style.height = `${clamp(height, 87, bed.clientHeight - 20)}px`;
    return describeSize();
  }

  function selectTiles(test: (tile: HTMLButtonElement) => boolean) {
    let count = 0;
    for (const tile of stage.querySelectorAll<HTMLButtonElement>("[data-tile]")) {
      const selected = test(tile);
      count += Number(selected);
      tile.classList.toggle("is-selected", selected);
      tile.setAttribute("aria-pressed", String(selected));
    }
    return count;
  }

  function checkedMembers() {
    return [...stage.querySelectorAll<HTMLInputElement>("[data-checks] [data-member]:checked")].map(input => input.closest<HTMLElement>(".check-item")!);
  }

  function addFiles(names: readonly string[]) {
    if (names.length === 0) return "";
    const entries = doc.createDocumentFragment();
    for (const name of names) {
      const entry = doc.createElement("div");
      entry.className = "item";
      entry.textContent = name;
      entries.append(entry);
    }
    inside("[data-files]").prepend(entries);
    return `ファイル ${names.length} 件を一覧の先頭に追加しました。`;
  }

  function setLifted(source: HTMLElement, raised: boolean) {
    source.classList.toggle("lifted", raised);
    return raised ? "カードを持ち上げました。" : "カードを下ろしました。";
  }

  function commit(example: Example, source: HTMLElement, target: HTMLElement | null, {settle = true, offset, members}: CommitOptions = {}): string {
    const name = target?.dataset.name;
    switch (example.effect) {
      case "lift":
        return setLifted(source, !source.classList.contains("lifted"));
      case "return":
        return "ドロップできないため、カードを元の位置に戻しました。";
      case "move":
      case "snap":
        target!.querySelector<HTMLElement>("[data-seat]")!.append(source);
        return `「${name}」に移動しました。`;
      case "insert": {
        const anchor = target!.closest(".reorder-row") ?? target!;
        anchor.before(source.closest(".reorder-row")!);
        return `「${name}」に移動しました。`;
      }
      case "file":
        return addFiles(["点検写真.jpg"]);
      case "bundle": {
        const selection = members ?? checkedMembers();
        for (const member of selection) {
          member.querySelector(".member-checkbox")!.remove();
          member.removeAttribute("data-grab");
          member.classList.remove("check-item");
          target!.querySelector<HTMLElement>("[data-seat]")!.append(member);
        }
        return `${selection.length} 件の項目を「報告に含める」に移動しました。`;
      }
      case "autoscroll":
        target!.before(source);
        return `「${name}」の前に挿入しました。`;
      case "trash":
        source.hidden = true;
        control<HTMLButtonElement>('[data-action="apply"]').disabled = true;
        control<HTMLButtonElement>('[data-action="undo"]').disabled = false;
        return "「古い点検メモ」を削除しました。「元に戻す」で復元できます。";
      case "group": {
        const folder = target!.querySelector<HTMLElement>("[data-folder]")!;
        target!.querySelector<HTMLElement>("[data-seat]")!.append(source);
        source.hidden = true;
        target!.querySelector<HTMLElement>("[data-group-app]")!.hidden = true;
        folder.hidden = false;
        if (settle) animate(folder, [{opacity:0}, {opacity:1}], {
          duration:duration("durationNormal"), easing:token("curveEasyEase")
        });
        return "「予定」と「メモ」を仕事フォルダーにまとめました。";
      }
      case "swap": {
        const origin = source.parentElement!;
        const destinationSeat = target!.querySelector<HTMLElement>("[data-seat]")!;
        if (origin === destinationSeat) return "写真は同じ位置にあります。";
        const neighbor = destinationSeat.firstElementChild as HTMLElement;
        const sourceStart = offset ?? source.getBoundingClientRect();
        const neighborStart = neighbor.getBoundingClientRect();
        origin.append(neighbor);
        destinationSeat.append(source);
        if (settle) {
          land(source, sourceStart);
          land(neighbor, neighborStart);
        }
        return "2枚の位置を交換しました。";
      }
      default:
        throw new Error("この作例の確定にはドロップ先を使いません。");
    }
  }

  function setTarget(gesture: Gesture, next: HTMLElement | null) {
    if (gesture.target === next) return;
    view.clearTimeout(gesture.groupTimer);
    gesture.target?.removeAttribute("data-over");
    const oldHint = gesture.target?.querySelector<HTMLElement>("[data-drop-hint]");
    if (oldHint) oldHint.hidden = true;
    gesture.target = next;
    if (next) {
      next.dataset.over = "";
      const newHint = next.querySelector<HTMLElement>("[data-drop-hint]");
      if (newHint) newHint.hidden = false;
      if (gesture.example.effect === "group" && pointer?.gesture === gesture) {
        gesture.groupTimer = view.setTimeout(() => {
          if (pointer?.gesture === gesture && gesture.target === next) {
            finishPointerGesture(gesture);
          }
        }, duration("durationUltraSlow"));
      }
    }
  }

  function targetAt(point: Point, gesture: Gesture): HTMLElement | null {
    if (gesture.example.effect === "group") {
      const target = spot("group");
      const moving = gesture.ghost!.querySelector(".app-icon")!.getBoundingClientRect();
      const resting = target!.querySelector("[data-group-app] .app-icon")!.getBoundingClientRect();
      const width = Math.max(0, Math.min(moving.right, resting.right) - Math.max(moving.left, resting.left));
      const height = Math.max(0, Math.min(moving.bottom, resting.bottom) - Math.max(moving.top, resting.top));
      return width * height >= resting.width * resting.height * .35 ? target : null;
    }
    const hit = doc.elementsFromPoint(point.x, point.y).find(element => stage.contains(element));
    if (gesture.example.effect === "snap" && hit?.closest(".snap-grid")) {
      return [...stage.querySelectorAll<HTMLElement>(".cell")].reduce((nearest, cell) => {
        const distance = (element: HTMLElement) => {
          const p = center(element);
          return (p.x - point.x)**2 + (p.y - point.y)**2;
        };
        return distance(cell) < distance(nearest) ? cell : nearest;
      });
    }
    const target = hit?.closest<HTMLElement>("[data-drop]");
    const {effect, to} = gesture.example;
    if (["file", "bundle", "trash"].includes(effect) && target?.dataset.drop !== to) return null;
    return target ?? null;
  }

  function beginGesture(source: HTMLElement, point: Point): Gesture {
    const example = currentExample();
    const bounds = source.getBoundingClientRect();
    const gesture: Gesture = {
      example, source, point, start:point, bounds, target:null,
      previousPhase:state.phase, velocity:0, movedAt:performance.now()
    };
    if (example.effect === "resize") {
      gesture.initialSize = inside("[data-size-panel]").getBoundingClientRect();
    } else if (example.effect === "range") {
      gesture.initialSelection = [...stage.querySelectorAll<HTMLButtonElement>('[data-tile][aria-pressed="true"]')];
      gesture.rectangle = doc.createElement("div");
      gesture.rectangle.className = "selection-box";
      gesture.rectangle.setAttribute("aria-hidden", "true");
      source.append(gesture.rectangle);
    } else if (example.effect === "momentum") {
      gesture.startScroll = source.scrollTop;
    } else {
      const ghost = doc.createElement("div");
      ghost.className = "ghost";
      ghost.inert = true;
      ghost.setAttribute("aria-hidden", "true");
      ghost.style.width = `${bounds.width}px`;
      ghost.style.height = `${bounds.height}px`;
      const members = example.effect === "bundle" ? checkedMembers() : [source];
      const visualOrder = [source, ...members.filter(member => member !== source)];
      for (const [index, member] of visualOrder.entries()) {
        const copy = member.cloneNode(true) as HTMLElement;
        for (const attribute of ["data-grab", "data-item", "data-placeholder", "data-held"]) copy.removeAttribute(attribute);
        copy.style.zIndex = String(visualOrder.length - index);
        copy.style.translate = `${index * 4}px ${index * 5}px`;
        ghost.append(copy);
      }
      gesture.ghost = ghost;
      gesture.members = members;
      gesture.stackWidth = (visualOrder.length - 1) * 4;
      stage.append(ghost);
      if (source.hasAttribute("data-placeholder")) source.style.setProperty("--placeholder-height", `${bounds.height}px`);
      for (const member of members) member.dataset.held = "";
    }
    phase("middle");
    return gesture;
  }

  function sizeSelection(gesture: Gesture, point: Point, playbackFrame?: DOMRect) {
    const bounds = gesture.source.getBoundingClientRect();
    const pointFrame = playbackFrame ?? bounds;
    const startX = gesture.start.x - gesture.bounds.left;
    const startY = gesture.start.y - gesture.bounds.top;
    const x = point.x - pointFrame.left;
    const y = point.y - pointFrame.top;
    const left = clamp(Math.min(startX, x), 1, bounds.width - 1);
    const right = clamp(Math.max(startX, x), 1, bounds.width - 1);
    const top = clamp(Math.min(startY, y), 1, bounds.height - 1);
    const bottom = clamp(Math.max(startY, y), 1, bounds.height - 1);
    Object.assign(gesture.rectangle!.style, {
      left:`${left - 1}px`, top:`${top - 1}px`,
      width:`${right - left}px`, height:`${bottom - top}px`
    });
    gesture.count = selectTiles(tile => {
      const r = tile.getBoundingClientRect();
      return r.left - bounds.left < right && r.right - bounds.left > left &&
        r.top - bounds.top < bottom && r.bottom - bounds.top > top;
    });
  }

  function moveGesture(gesture: Gesture, point: Point, trackVelocity = false) {
    const dx = point.x - gesture.start.x;
    const dy = point.y - gesture.start.y;
    const {example, source} = gesture;
    switch (example.effect) {
      case "resize":
        sizePanel(gesture.initialSize!.width + dx, gesture.initialSize!.height + dy);
        break;
      case "range":
        sizeSelection(gesture, point);
        break;
      case "momentum": {
        const now = performance.now();
        if (trackVelocity) {
          const change = gesture.point.y - point.y;
          if (change !== 0) {
            gesture.velocity = change / Math.max(8, now - gesture.movedAt);
            gesture.movedAt = now;
          }
        }
        source.scrollTop = gesture.startScroll! - dy;
        break;
      }
      default:
        const stageBounds = stage.getBoundingClientRect();
        gesture.offset = {
          x:clamp(gesture.bounds.left + dx, stageBounds.left + 1, stageBounds.right - gesture.bounds.width - (gesture.stackWidth ?? 0) - 1),
          y:example.effect === "insert" ? point.y - gesture.bounds.height - 7 : gesture.bounds.top + dy
        };
        gesture.ghost!.style.transform = ghostTransform(gesture.offset);
        setTarget(gesture, targetAt(point, gesture));
    }
    gesture.point = point;
  }

  function clearGesture(gesture?: Gesture, restore = false, keepGhost = false) {
    if (!gesture) return;
    setTarget(gesture, null);
    for (const member of gesture.members ?? []) member.removeAttribute("data-held");
    gesture.source.style.removeProperty("--placeholder-height");
    gesture.rectangle?.remove();
    if (!keepGhost) gesture.ghost?.remove();
    if (restore) {
      if (gesture.initialSize) sizePanel(gesture.initialSize.width, gesture.initialSize.height);
      if (gesture.initialSelection) selectTiles(tile => gesture.initialSelection!.includes(tile));
      if (gesture.startScroll !== undefined) gesture.source.scrollTop = gesture.startScroll;
    }
  }

  function cancelEffects() {
    for (const effect of endings) {
      effect.animation.cancel();
      effect.cleanup();
    }
    endings.clear();
  }

  function animate(element: HTMLElement, frames: Keyframe[], timing: KeyframeAnimationOptions, cleanup = () => {}) {
    if (motionOff()) {
      cleanup();
      return;
    }
    const animation = element.animate(frames, timing);
    const effect = {animation, cleanup};
    endings.add(effect);
    animation.finished.then(cleanup, () => {}).finally(() => endings.delete(effect));
  }

  function translatePoint(point: Point) {
    return `translate(${point.x}px, ${point.y}px)`;
  }

  function ghostTransform(point: Point) {
    const bounds = stage.getBoundingClientRect();
    return translatePoint({x:point.x - bounds.left - stage.clientLeft, y:point.y - bounds.top - stage.clientTop});
  }

  function animateReturn(gesture: Gesture) {
    const ghost = gesture.ghost!;
    if (!gesture.offset) {
      ghost.remove();
      return;
    }
    const bounds = gesture.source.getBoundingClientRect();
    animate(ghost, [
      {transform:ghostTransform(gesture.offset)},
      {transform:ghostTransform({x:bounds.left, y:bounds.top})}
    ], {duration:duration("durationNormal"), easing:token("curveDecelerateMid"), fill:"forwards"}, () => ghost.remove());
  }

  function land(source: HTMLElement, offset?: Point) {
    if (!offset || source.hidden || motionOff()) return;
    const bounds = source.getBoundingClientRect();
    animate(source, [
      {transform:translatePoint({x:offset.x - bounds.left, y:offset.y - bounds.top})},
      {transform:translatePoint({x:0, y:0})}
    ], {duration:duration("durationNormal"), easing:token("curveDecelerateMid")});
  }

  function walk(milliseconds: number, signal: AbortSignal, update: (progress: number) => void) {
    return new Promise<boolean>(resolve => {
      let frame = 0;
      const finish = (complete: boolean) => {
        view.cancelAnimationFrame(frame);
        signal.removeEventListener("abort", abort);
        resolve(complete);
      };
      const abort = () => finish(false);
      if (signal.aborted) return finish(false);
      signal.addEventListener("abort", abort, {once:true});
      const start = performance.now();
      const advance = (timestamp: number) => {
        const progress = clamp((timestamp - start) / milliseconds, 0, 1);
        update(progress);
        if (progress === 1) finish(true);
        else frame = view.requestAnimationFrame(advance);
      };
      frame = view.requestAnimationFrame(advance);
    });
  }

  async function coast(element: HTMLElement, velocity: number, parentSignal?: AbortSignal) {
    inertia?.abort();
    const controller = new AbortController();
    inertia = controller;
    const signal = parentSignal ? AbortSignal.any([parentSignal, controller.signal]) : controller.signal;
    const start = element.scrollTop;
    const maxScroll = element.scrollHeight - element.clientHeight;
    const distance = clamp(start + velocity * 125, 0, maxScroll) - start;
    if (!motionOff() && Math.abs(distance) > 2) {
      await walk(duration("durationSlow"), signal, progress => {
        element.scrollTop = start + distance * (1 - (1 - progress)**3);
      });
    }
    if (inertia === controller) inertia = undefined;
  }

  function finishGesture(gesture: Gesture, {settle = true} = {}) {
    const {example, source, target} = gesture;
    let message;
    let result: DragMotionPhase = "end";
    if (example.effect === "resize") {
      message = `${describeSize()}に変更しました。`;
      clearGesture(gesture);
    } else if (example.effect === "range") {
      message = `${gesture.count ?? 0} 件を選択しました。`;
      clearGesture(gesture);
    } else if (example.effect === "momentum") {
      message = "一覧の表示位置を移動しました。";
      clearGesture(gesture);
    } else {
      const valid = target && example.effect !== "return";
      const commitsDrop = valid || example.effect === "lift";
      const returnGhost = settle && !motionOff() && !commitsDrop;
      clearGesture(gesture, false, returnGhost);
      if (commitsDrop) {
        message = commit(example, source, target, {settle, offset:gesture.offset, members:gesture.members});
        if (settle && ["move", "snap", "insert", "autoscroll"].includes(example.effect)) {
          land(source, gesture.offset);
        }
      } else {
        if (returnGhost) animateReturn(gesture);
        message = "元の位置に戻しました。";
      }
      if (example.effect === "lift") result = source.classList.contains("lifted") ? "end" : "start";
    }
    phase(result);
    status(message);
  }

  function demoPath(source: HTMLElement, example: Example): [Point, Point] {
    const bounds = source.getBoundingClientRect();
    if (example.effect === "resize") {
      const start = center(source);
      const panel = inside("[data-size-panel]").getBoundingClientRect();
      const bed = inside("[data-resize-bed]").getBoundingClientRect();
      return [start, {x:start.x + Math.min(76, bed.right - panel.right - 10), y:start.y + 48}];
    }
    if (example.effect === "range") {
      const tiles = stage.querySelectorAll<HTMLButtonElement>("[data-tile]");
      const first = tiles[0].getBoundingClientRect();
      const second = tiles[1].getBoundingClientRect();
      return [{x:first.left - 4, y:first.top - 4}, {x:second.right + 2, y:second.bottom - 1}];
    }
    if (example.effect === "momentum") return [pointAt(bounds, .5, .77), pointAt(bounds, .5, .2)];
    if (example.effect === "lift") return [center(source), pointAt(bounds, .58, .18)];
    if (example.effect === "autoscroll") {
      const scrollBounds = scrollBox().getBoundingClientRect();
      return [center(source), pointAt(scrollBounds, .58, .92)];
    }
    const target = spot(example.to)!;
    if (example.effect === "snap") return [center(source), pointAt(target.getBoundingClientRect(), .72, .28)];
    if (example.effect === "group") return [center(source), center(target!.querySelector("[data-group-app] .app-icon")!)];
    return [center(source), center(target)];
  }

  function placeAtDemoTarget(gesture: Gesture) {
    const example = gesture.example;
    if (example.effect === "autoscroll") {
      const list = scrollBox();
      list.scrollTop = list.scrollHeight;
      moveGesture(gesture, center(spot(example.to)!));
    }
    if (example.to) setTarget(gesture, spot(example.to));
  }

  function stopPointer(restore = true) {
    view.cancelAnimationFrame(dragFrame);
    dragFrame = 0;
    if (!pointer) return;
    const {id, gesture} = pointer;
    pointer = undefined;
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
    clearGesture(gesture, restore);
  }

  function stopMotion() {
    playback?.controller.abort();
    clearGesture(playback?.gesture, true);
    playback = undefined;
    inertia?.abort();
    inertia = undefined;
    cancelEffects();
    clearGesture(frozen, true);
    frozen = undefined;
    stopPointer();
    transport(false);
  }

  function stopPreview() {
    if (!playback && !frozen) return;
    const interruptedPreview = stage.dataset.phase === "middle";
    stopMotion();
    if (interruptedPreview) {
      phase("start");
      status("開始前の状態です。");
    }
  }

  function showPhase(name: DragMotionPhase) {
    stopMotion();
    renderStart();
    if (name === "start") return;
    const example = currentExample();
    const source = item(example.from);
    const [start, end] = demoPath(source, example);
    const gesture = beginGesture(source, start);
    moveGesture(gesture, end);
    if (name === "middle") {
      if (example.effect === "autoscroll") {
        scrollBox().scrollTop = scrollBox().clientHeight * .65;
        moveGesture(gesture, end);
      }
      if (example.to && example.effect !== "autoscroll") setTarget(gesture, spot(example.to));
      frozen = gesture;
      status(example.middle);
      return;
    }
    placeAtDemoTarget(gesture);
    if (example.effect === "momentum") source.scrollTop += 106;
    finishGesture(gesture, {settle:false});
  }

  async function play() {
    if (motionOff()) {
      showPhase("end");
      return;
    }
    stopMotion();
    renderStart();
    const example = currentExample();
    const run: Playback = {controller:new AbortController()};
    playback = run;
    const signal = run.controller.signal;
    transport(true);
    status("再生中です。");
    const source = item(example.from);
    const [start, end] = demoPath(source, example);
    const gesture = beginGesture(source, start);
    run.gesture = gesture;
    moveGesture(gesture, start);
    if (gesture.ghost) {
      animate(gesture.ghost, [{opacity:0}, {opacity:1}], {
        duration:duration("durationNormal"), easing:token("curveEasyEase")
      });
    }
    const pickup = duration("durationFaster");
    if (!await walk(pickup, signal, () => {})) return;
    const travel = example.effect === "momentum" ? duration("durationNormal") : 2 * duration("durationSlow");
    if (!await walk(travel, signal, progress => {
      const point = {x:start.x + (end.x-start.x)*progress, y:start.y + (end.y-start.y)*progress};
      if (example.effect === "range") sizeSelection(gesture, point, gesture.bounds);
      else moveGesture(gesture, point);
    })) return;
    if (example.effect === "autoscroll") {
      const list = scrollBox();
      const max = list.scrollHeight - list.clientHeight;
      if (!await walk(2 * duration("durationSlow"), signal, progress => {
        list.scrollTop = max * progress;
        moveGesture(gesture, end);
      })) return;
      placeAtDemoTarget(gesture);
    } else if (example.effect === "momentum") {
      await coast(source, 1.1, signal);
      if (signal.aborted) return;
    } else {
      if (example.to) setTarget(gesture, spot(example.to));
      const hold = example.effect === "group" ? duration("durationUltraSlow") : pickup;
      if (!await walk(hold, signal, () => {})) return;
    }
    finishGesture(gesture);
    run.gesture = undefined;
    await walk(duration("durationNormal"), signal, () => {});
    if (signal.aborted) return;
    playback = undefined;
    transport(false);
  }

  function autoScroll(gesture: Gesture) {
    const list = scrollBox();
    const box = list.getBoundingClientRect();
    const {x, y} = gesture.point;
    if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) {
      const edge = 34;
      const down = Math.max(0, y - (box.bottom - edge));
      const up = Math.max(0, (box.top + edge) - y);
      if (up || down) {
        list.scrollTop += (down - up) * .42;
        setTarget(gesture, targetAt(gesture.point, gesture));
      }
    }
    dragFrame = view.requestAnimationFrame(() => autoScroll(gesture));
  }

  stage.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary || pointer) return;
    suppressClick = false;
    const source = (event.target as Element).closest<HTMLElement>("[data-grab]");
    if (!source || (event.target as Element).closest("input")) return;
    const example = currentExample();
    if (example.effect === "bundle" && !source.querySelector<HTMLInputElement>("[data-member]")!.checked) {
      status("チェックした矩形をつかんで移動します。");
      return;
    }
    stopPreview();
    inertia?.abort();
    cancelEffects();
    pointer = {id:event.pointerId, source, start:pointFrom(event), gesture:undefined};
  }, listener);

  view.addEventListener("pointermove", event => {
    if (pointer?.id !== event.pointerId) return;
    if (event.pointerType === "mouse" && (event.buttons & 1) === 0) {
      cancelPointer();
      return;
    }
    const point = pointFrom(event);
    if (!pointer.gesture) {
      const start = pointer.start;
      if (Math.hypot(point.x - start.x, point.y - start.y) < 5) return;
      pointer.gesture = beginGesture(pointer.source, start);
      stage.setPointerCapture(event.pointerId);
      if (pointer.gesture.example.effect === "autoscroll") autoScroll(pointer.gesture);
      status("操作中です。");
    }
    moveGesture(pointer.gesture, point, true);
  }, listener);

  view.addEventListener("pointerup", event => {
    if (pointer?.id !== event.pointerId) return;
    const {gesture} = pointer;
    if (!gesture) {
      stopPointer(false);
      return;
    }
    moveGesture(gesture, pointFrom(event));
    finishPointerGesture(gesture);
  }, listener);

  function finishPointerGesture(gesture: Gesture) {
    const id = pointer!.id;
    suppressClick = true;
    pointer = undefined;
    view.cancelAnimationFrame(dragFrame);
    dragFrame = 0;
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
    finishGesture(gesture);
    if (gesture.example.effect === "momentum" && performance.now() - gesture.movedAt < 100) {
      void coast(gesture.source, gesture.velocity);
    }
  }

  function cancelPointer() {
    if (!pointer) return;
    const {gesture} = pointer;
    stopPointer();
    if (gesture) {
      phase(gesture.previousPhase);
      status("操作を取り消しました。");
    }
  }

  view.addEventListener("pointercancel", event => {
    if (event.pointerId === pointer?.id) cancelPointer();
  }, listener);
  stage.addEventListener("lostpointercapture", event => {
    if (event.pointerId === pointer?.id && event.buttons === 0) cancelPointer();
  }, listener);
  view.addEventListener("blur", cancelPointer, listener);
  doc.addEventListener("keydown", event => {
    if (event.key !== "Escape" || (!pointer && doc.activeElement?.closest(".fluent-drag-motion") !== root)) return;
    if (pointer) cancelPointer();
    else if (playback || frozen) showPhase("start");
  }, listener);

  stage.addEventListener("click", event => {
    if (suppressClick && event.detail) {
      suppressClick = false;
      return;
    }
    if ((event.target as Element).closest('[data-action="choose-file"]')) {
      stopPreview();
      control<HTMLInputElement>("[data-file-picker]").click();
      return;
    }
    const button = (event.target as Element).closest("[data-tile]");
    if (!button) return;
    stopMotion();
    const count = selectTiles(tile => (tile.getAttribute("aria-pressed") === "true") !== (tile === button));
    phase("end");
    status(`${count} 件を選択しました。`);
  }, listener);

  stage.addEventListener("change", event => {
    if ((event.target as Element).matches("[data-member]")) {
      stopPreview();
      status(`${checkedMembers().length} 件を選択中です。`);
    }
  }, listener);

  function clearNativeDrop() {
    spot("file-zone")?.removeAttribute("data-over");
  }

  function receivesFiles(event: DragEvent) {
    return event.dataTransfer?.types.includes("Files");
  }

  root.addEventListener("dragover", event => {
    const target = spot("file-zone");
    if (!target || !receivesFiles(event)) return;
    event.preventDefault();
    const inDropZone = target.contains(event.target as Node);
    event.dataTransfer!.dropEffect = inDropZone ? "copy" : "none";
    target.toggleAttribute("data-over", inDropZone);
  }, listener);

  root.addEventListener("dragleave", event => {
    const target = spot("file-zone");
    if (target && !target.contains(event.relatedTarget as Node | null)) clearNativeDrop();
  }, listener);

  root.addEventListener("drop", event => {
    const target = spot("file-zone");
    if (!target || !receivesFiles(event)) return;
    event.preventDefault();
    clearNativeDrop();
    if (!target.contains(event.target as Node)) return;
    stopMotion();
    const message = addFiles(Array.from(event.dataTransfer!.files, file => file.name));
    if (message) {
      phase("end");
      status(message);
    }
  }, listener);

  controls.addEventListener("change", event => {
    const input = event.target as HTMLInputElement;
    if (!input.matches("[data-file-picker]")) return;
    const names = Array.from(input.files ?? [], file => file.name);
    input.value = "";
    if (names.length === 0) return;
    stopMotion();
    const message = addFiles(names);
    if (message) {
      phase("end");
      status(message);
    }
  }, listener);

  controls.addEventListener("click", event => {
    const button = (event.target as Element).closest<HTMLButtonElement>("[data-action]");
    if (!button) return;
    stopMotion();
    const example = currentExample();
    const source = item(example.from);
    let message;
    switch (button.dataset.action) {
      case "lift":
      case "rest":
        message = setLifted(source, button.dataset.action === "lift");
        break;
      case "larger":
      case "smaller": {
        const bounds = inside("[data-size-panel]").getBoundingClientRect();
        const step = button.dataset.action === "larger" ? 1 : -1;
        message = `${sizePanel(bounds.width + step * 24, bounds.height + step * 16)}に変更しました。`;
        break;
      }
      case "select-all":
      case "clear-selection":
        message = `${selectTiles(() => button.dataset.action === "select-all")} 件を選択しました。`;
        break;
      case "scroll-up":
      case "scroll-down": {
        const box = scrollBox();
        box.scrollTop += button.dataset.action === "scroll-up" ? -135 : 135;
        message = "一覧の表示位置を移動しました。";
        break;
      }
      case "undo":
        source.hidden = false;
        control<HTMLButtonElement>('[data-action="apply"]').disabled = false;
        button.disabled = true;
        control<HTMLButtonElement>('[data-action="apply"]').focus();
        message = "「古い点検メモ」を元に戻しました。";
        break;
      case "ungroup":
        seat("group-origin").append(source);
        source.hidden = false;
        inside("[data-group-app]").hidden = false;
        inside("[data-folder]").hidden = true;
        message = "アイコンを元の場所に戻しました。";
        break;
      default: {
        const selected = controls.querySelector<HTMLSelectElement>("[data-destination]");
        let to = button.dataset.to || selected?.value || example.to;
        if (example.effect === "swap") {
          to = source.closest<HTMLElement>("[data-drop]")!.dataset.drop === "left-seat" ? "right-seat" : "left-seat";
        }
        if (example.effect === "bundle" && checkedMembers().length === 0) {
          status("移動する項目を選択してください。");
          return;
        }
        const target = spot(to);
        message = commit(example, source, target);
        if (example.effect === "autoscroll") {
          scrollBox().scrollTop = target!.offsetTop - scrollBox().offsetTop - 42;
        }
        if (example.effect === "trash") control<HTMLButtonElement>('[data-action="undo"]').focus();
      }
    }
    phase(button.dataset.action === "rest" ? "start" : "end");
    status(message);
  }, listener);

  function activate(index: number) {
    stopMotion();
    state.current = index;
    renderStart();
  }

  function updateMotion() {
    if (!motionOff()) return;
    if (playback) showPhase("end");
    else {
      inertia?.abort();
      cancelEffects();
    }
  }

  reducedMotion.addEventListener("change", updateMotion, listener);
  let stageWidth = stage.clientWidth;
  const stageResize = new ResizeObserver(() => {
    if (lifetime.signal.aborted || stage.clientWidth === stageWidth) return;
    stageWidth = stage.clientWidth;
    if (frozen) showPhase("middle");
    if (currentExample().effect === "resize") describeSize();
  });
  stageResize.observe(stage);
  return {
    activate,
    showPhase,
    play,
    stop() {
      showPhase("start");
      status("再生を停止しました。開始前の状態を表示しています。");
    },
    setStill(checked: boolean) {
      still = checked;
      updateMotion();
    },
    dispose() {
      lifetime.abort();
      stageResize.disconnect();
      stopMotion();
      stage.replaceChildren();
      controls.replaceChildren();
    },
  };
}
