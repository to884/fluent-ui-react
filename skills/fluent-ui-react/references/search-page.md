# 検索欄で一覧を絞り込むページ

React アプリの `App.tsx` として使える例。React v9 のコンポーネントとアイコンを使うため、npm の場合は `npm install @fluentui/react-components@9 @fluentui/react-icons` を実行する。アプリ側に Provider があれば、`Directory` をその配下に置く。

```tsx
import { useState } from "react";
import {
  Field, FluentProvider, Input, Title1, makeStyles, tokens, webLightTheme,
} from "@fluentui/react-components";
import { Search20Regular } from "@fluentui/react-icons";

const teams = ["営業", "製品開発", "品質管理"];

const useStyles = makeStyles({
  page: {
    display: "grid",
    rowGap: tokens.spacingVerticalL,
    maxWidth: "42rem",
    marginInline: "auto",
    paddingInline: tokens.spacingHorizontalL,
    paddingBlock: tokens.spacingVerticalXXL,
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
  },
});

function Directory() {
  const styles = useStyles();
  const [query, setQuery] = useState("");
  const matches = teams.filter(team => team.includes(query.trim()));

  return (
    <main className={styles.page}>
      <Title1 as="h1">チーム一覧</Title1>
      <Field label="チーム名で検索">
        <Input
          contentBefore={<Search20Regular aria-hidden="true" />}
          value={query}
          onChange={(_, data) => setQuery(data.value)}
        />
      </Field>
      <div role="status">
        {matches.length > 0
          ? `${matches.length} 件のチーム`
          : "該当するチームはありません。検索語を変えてください。"}
      </div>
      {matches.length > 0 && (
        <ul>
          {matches.map(team => <li key={team}>{team}</li>)}
        </ul>
      )}
    </main>
  );
}

export default function App() {
  return (
    <FluentProvider theme={webLightTheme}>
      <Directory />
    </FluentProvider>
  );
}
```

Tab キーで検索欄に移り、「開発」で「製品開発」だけが残ること、候補にない語で空の結果が表示されること、検索語を消すと全件に戻ることを確認する。
