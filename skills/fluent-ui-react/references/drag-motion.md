# ドラッグ操作の16作例

[DragMotionGallery.tsx](../assets/DragMotionGallery.tsx)、[drag-motion-controller.ts](../assets/drag-motion-controller.ts)、[drag-motion.css](../assets/drag-motion.css) を同じフォルダーへコピーする。React 18 以降、同じメジャー版の React DOM、`@fluentui/react-components` v9 が必要になる。既存の `FluentProvider` がある場合は、その内側にギャラリーを置く。

```tsx
"use client";

import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { DragMotionGallery } from "./DragMotionGallery";

export function DragMotionPage() {
  return (
    <FluentProvider theme={webLightTheme}>
      <DragMotionGallery initialExample={3} />
    </FluentProvider>
  );
}
```

`initialExample` は最初に表示する作例の番号（1〜16）で、既定は1。テーマは親の `FluentProvider` に追従する。 親要素で利用可能な横幅を確保する。Next.js App Router では、FluentProvider を作るコードも上の例のようにクライアントコンポーネントに置く。サーバー側のページからはこのクライアントコンポーネントを読み込む。見本の再生と実際の操作に加え、開始前・操作中・操作後を静止状態で表示できる。

| 作例 | 操作で確認すること |
| --- | --- |
| 01 カンバンボード | 隣の列にカードを移すと状態が変わる。 |
| 02 持ち上げ | ドラッグ中の影でつかんだカードを特定できる。 |
| 03 プレースホルダー | 元のコンテナが点線になり、ドロップ先と同じアクセント色を保つ。 |
| 04 挿入位置の線 | ドロップで線が消え、カード間は等間隔になる。 |
| 05 スナップ | グリッドの中で離すと最も近いセルの中央に収まる。 |
| 06 ドロップゾーン | 実際に受け付ける場所だけを枠と文言で示す。 |
| 07 ファイルドロップ | 矩形の領域へのドロップかファイル選択で一覧に追加する。 |
| 08 元の位置へ戻る | 置けない場所で離すと元へ戻る。 |
| 09 複数選択の移動 | チェック済み項目のどれかをつかむと、選択された矩形が重なって移動する。 |
| 10 自動スクロール | ドラッグ中に一覧の端に近づくと、一覧内がスクロールする。 |
| 11 リサイズハンドル | 右下のハンドルで幅と高さを変えられる。 |
| 12 範囲選択 | 囲みに触れた項目を選択する。 |
| 13 ドラッグで削除 | ゴミ箱で離すと削除し、ボタンで復元できる。 |
| 14 慣性スクロール | 指を離すと短く減速する。 |
| 15 グループ化 | 2つのアイコンを重ねて待つとフォルダーができる。 |
| 16 入れ替え | ドロップ後に両方の項目が互いの位置へ移動する。 |

## 配色とモーション

- 操作や状態のアイコンには [Fluent System Icons](https://github.com/microsoft/fluentui-system-icons) の Regular を使う。リサイズハンドルは右下の斜線で示す。
- 背景と文字にはニュートラルトークンを使い、選択や移動先には `colorBrandBackground2`、`colorBrandForeground2`、`colorBrandStroke1` を使う。色と合わせて枠、点線、チェック、ラベルでも状態を伝える。
- ドラッグ中は対象をポインターに追従させ、元の幅と高さを保つ。持ち上げは影、ドロップ後の位置変更は短い減速で示す。フェードは `durationNormal`（200 ms）と `curveEasyEase` を基準にする。
- 「動きなし」または `prefers-reduced-motion: reduce` では、各段階と確定結果を即時に表示する。ドラッグに代えてクリック、タップ、キーボードで操作できるボタンや選択欄も用意する。
- 実ファイルの作例は、選んだファイル名を一覧に表示する。ギャラリー内ではアップロード枠でファイルを受け付ける。ギャラリーの外のドロップと実際のアップロードは、アプリ側で扱う。

[Fluent 2 Motion](https://fluent2.microsoft.design/motion) · [Fluent 2 Color](https://fluent2.microsoft.design/color) · [WCAG 2.2 のドラッグ操作](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
