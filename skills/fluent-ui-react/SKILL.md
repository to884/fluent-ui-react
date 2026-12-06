---
name: fluent-ui-react
description: Fluent UI React v9（@fluentui/react-components）で Web ページを新規作成・改修する。React で Fluent 2 のデザインを適用する依頼や、既存の Fluent UI React 画面にフォーム、一覧、ナビゲーション、グラフ、LP モーション、ドラッグ操作などを追加する依頼で使う。
---

# Fluent UI React で Web ページを作る

## 画面を設計する

まず利用者がこのページで終えたい作業を特定する。たとえば設定画面なら、現在値を読み、変更し、保存結果を確かめるまでをひと続きの操作として設計する。見出しで目的を示し、関連する項目は近くに置く。同じ操作のまとまりでは、最も重要なボタンに `appearance="primary"` を使う。

- **部品を選ぶ。** 別の URL に移動するなら `Link`、その場で操作するなら `Button`、値を入力するなら `Field` と `Input` などを組み合わせる。候補が複数あるときは、該当する Web **React** の Usage で用途と操作を照合する。[Button の使い分け](https://fluent2.microsoft.design/components/web/react/core/button/usage/)・[Field の使い方](https://fluent2.microsoft.design/components/web/react/core/field/usage/)
- **情報の優先順位を表す。** 見出しには意味に合う HTML 要素を使い、Fluent の書体と余白でグループの境界を示す。狭い幅では項目を読む順に積む。背景と本文にはニュートラル色を、主操作や選択にはブランド色を使う。[Design Language](https://fluent2.microsoft.design/design-language)・[設計原則](https://fluent2.microsoft.design/design-principles)・[レイアウト](https://fluent2.microsoft.design/layout)・[色](https://fluent2.microsoft.design/color/)
- **操作の結果を言葉にする。** ボタンには「変更を保存」のように動作がわかる名前を付ける。入力エラーは該当する欄の近くに、修正方法とともに表示する。検索結果が空なら、条件を解除するなど次にできることを示す。[Content Design](https://fluent2.microsoft.design/content)・[文章の指針](https://fluent2.microsoft.design/content-design)

## React v9 で実装する

1. 対象アプリのルート、依存関係、ロックファイル、既存のテーマを確認する。v9 のコンポーネントは `@fluentui/react-components` から読み込む。新規に依存を加える場合はプロジェクトのパッケージマネージャーを使う（npm の例は `npm install @fluentui/react-components@9`）。React と React DOM はパッケージの peerDependencies に合う組み合わせを使う。
2. 既存の `FluentProvider` の下にページを置く。新規アプリならルートを `<FluentProvider theme={webLightTheme}>` で包む。テーマ切替がある場合は同じ Provider に選択中のテーマを渡す。
3. コンポーネントの既定の外観を活かし、ページの配置は CSS Grid や Flexbox で組む。`makeStyles` はモジュール直下で定義し、色や余白には `tokens.colorNeutralBackground1` や `tokens.spacingVerticalM` など用途に合うトークンを使う。[デザイントークン](https://fluent2.microsoft.design/design-tokens/)
4. コンポーネントの組み合わせ、スロット、イベント引数は v9 Storybook の該当例で調べる。たとえば制御された `Input` は `value` と `onChange={(_, data) => setValue(data.value)}` を組にする。公開中の例と手元の版に差があれば、インストール済みの型定義と同じバージョンのソースを確認する。Web Components 用のカスタム要素や React v8 の API は別の実装である。[Web 部品の入口](https://fluent2.microsoft.design/components/web)・[React v9 Storybook](https://react.fluentui.dev/)・[Fluent UI ソース](https://github.com/microsoft/fluentui)
5. アイコンが操作を識別しやすくする場合は、カタログで意味と形を選び、`@fluentui/react-icons` の公開名を確認して個別に import する。アイコンだけのボタンには `aria-label` で操作名を付ける。隣に同じ意味のラベルがあるアイコンは装飾として扱う。[アイコンカタログ](https://fluenticons.co/)・[Fluent System Icons ソース](https://github.com/microsoft/fluentui-system-icons)

検索欄と一覧を持つページの実装は [検索ページの例](references/search-page.md) を参照する。既存画面では必要な部分だけ取り入れる。

グラフや KPI を作る場合は [グラフと KPI の実行できる16例](references/chart-patterns.md) を参照する。この作例には React 18 以降が必要になる。データの比較や変化を読み取る助けになる動きだけを選び、Fluent 2 のモーションと配色を優先する。

フェードアップ、読了バーなどの名前で指定された動きを画面や資料に入れる場合は [LP モーションの実行できる16例](references/lp-motion.md) を参照する。ギャラリー全体か、既存の `FluentProvider` に組み込める個別作例を使う。

ドラッグ操作を作る場合は [ドラッグ操作の16作例](references/drag-motion.md) を参照する。既存の `FluentProvider` の下で例ごとに再生・操作でき、ドラッグを使わない操作とモーション低減にも対応する。

## 画面を確かめる

対象アプリの型検査とビルドを実行し、実際のルートから主操作を試す。入力欄にラベルがあり、キーボードだけで操作を完了でき、フォーカス位置を目で追えることを確かめる。ダイアログがある場合は閉じた後のフォーカスも確認する。意味のある状態変化は色以外でも伝え、読み上げに使う名前や通知を確認する。狭い画面と 200% 拡大で文字や操作が欠けず、対応するテーマや強制カラーでも内容を判別できるかを見る。[アクセシビリティ指針](https://fluent2.microsoft.design/accessibility)
