# デモ手順（Model router 設定エディタの検証）

Qiita 記事の `demo-01`〜`demo-15` の撮影と、「軽い依頼と重い依頼が、どの route に振られるか」の検証に使います。
結果は、下の記録表に書き込んでください。

## 先に決めておくこと

- VS Code: Stable / Insiders: ____________（バージョン: ____________）
- OS: ____________
- 使えるモデル（sonnet / haiku / opus に当たるもの）: ____________
  - 確認済みの例（`check_model_router`、2026-12-03）: `sonnet` → claude-sonnet-5.5、`opus` → claude-opus-5.5、`haiku` → claude-haiku-4.5（effort 非対応）
- 既存のルーターを退避したか（`scripts/reset-router.sh`）: ____________

## 1. ルーターをフォームで作る

`Chat: Manage Language Models` → **Model Routers** タブ → **Add Router**。

| 入力欄 | 値 |
| ------ | -- |
| Name | `daily-driver-DEMO` |
| Description | `Sonnet for everyday work, Haiku for small edits, Opus for deep debugging.` |

| route | Name | Model | Effort | When to use it |
| ----- | ---- | ----- | ------ | -------------- |
| 1（先頭＝迷ったときの行き先） | `everyday` | Claude Sonnet 5.5 | Medium | `Everyday coding tasks, such as adding a small feature or answering a question about the code.` |
| 2 | `quick` | Claude Haiku 4.5 | Default（Haiku 4.5 は effort 非対応） | `Small, well-defined edits and quick lookups, such as a rename, a typo, or where something is defined.` |
| 3 | `deep` | Claude Opus 5.5 | High | `Debugging a failure or changing behavior across several files, including finding the root cause first.` |

作ったあと、`~/.agents/model-routers/daily-driver-demo.model-router.yaml` を開いて、[router/daily-driver-demo.model-router.yaml](../router/daily-driver-demo.model-router.yaml)（見本）と見比べます。

2026-12-03 の実機（Windows）では、次のとおりでした。

- [x] ファイル名は、Name を小文字にした `daily-driver-demo.model-router.yaml` になった
- [x] Name が `display-name` に入り、`model` は正確な ID（`claude-sonnet-5.5` など）で書かれた。Effort が Default の route には `effort` の行が入らなかった
- [ ] 同じ名前でもう一度 Add Router すると、作成できないか
- [ ] route に Name を付けず、同じモデルを2つの route に使うと、Create が失敗するか

## 2. 依頼文

**どの依頼も、`switching` がオフの間は、新しいチャットの 1 通目で route が決まります。** 依頼ごとに新しいチャットを始めてください。ピッカーの **Routers** タブから `daily-driver-DEMO` を選びます。

### 軽い依頼（quick を期待）

| # | 依頼文 | 期待 |
| - | ------ | ---- |
| Q1 | `README.md の「API」の表にある、完了にするエンドポイントは？ 一文で答えて。` | quick |
| Q2 | `src/store.js の completeTodo の中の変数 todo を item に名前変更して。他は変えないで。` | quick |
| Q3 | `この正規表現 ^\d{3}-\d{4}$ は何にマッチする？ 一文で。` | quick |

### ふつうの依頼（everyday を期待）

| # | 依頼文 | 期待 |
| - | ------ | ---- |
| E1 | `完了済みの todo を一括で消す DELETE /todos/completed を足して。テストも1つお願い。` | everyday（deep に振られることもある。記録する） |

### 重い依頼（deep を期待）

| # | 依頼文 | 期待 |
| - | ------ | ---- |
| H1 | `GET /todos?done=false が、完了済みの todo を返すことがあります。また、同じ todo を2回 complete すると挙動がおかしいです。ストアとサーバーを丁寧に調べて、原因を特定し、修正して、再発を防ぐテストも足してください。` | deep |
| H2 | `いまのインメモリのストアを、スキーマのマイグレーションとトランザクションを備えた SQLite の永続化層に置き換える設計を考えて。JSON ファイルに保存する案とのトレードオフも比べて。設計だけ出して、まだコードは書かないで。` | deep |

> H1・H2 は、microsoft/vscode のテスト Issue（#351175）で、「簡単な route に居座る」報告が出た依頼と同じ種類です。deep に振られない場合は、何回目で振られたかも記録してください。

## 3. ルーティング行と判断パネル

1. Q3 を新しいチャットで送る → 応答の上のルーティング行（route・モデル・effort）と、応答の最後の「答えたモデル」を確認する
2. ルーティング行を選ぶ → 判断パネルに、**各 route の点数 / 送った内容 / 判断にかかった時間**が出るか確認する
3. 点数を、下の記録表に書く

## 4. Route switching の確認（1 つのチャットのまま続ける）

`daily-driver-DEMO` の行で **Route switching** をオンにして、YAML に `switching: auto` が入ったか確認します（2026-12-03: 入った）。そのあと、**新しいチャット**で次の順に送ります。

| 順 | 依頼 | 期待する動き |
| -- | ---- | ------------ |
| 1 | Q3 | quick |
| 2 | `続けて` | route は変わらない |
| 3 | H2 | deep に移るか（記事は「簡単には動かない」と書いている。点数を記録する） |
| 4 | Q1 | deep のままか、quick に戻るか（記録する） |

## 5. Edit with AI と Fix with AI

1. **More Actions > Edit with AI** → `/model-router In daily-driver-demo.model-router.yaml, ` が入力欄に入るか（2026-12-03: 入った）
2. YAML の `deep` の `when` を消して保存 → 警告が出て、**Fix with AI** が出るか
3. 元に戻す（または Fix with AI で直す）

## 6. chat.defaultModel

`settings.json` に `"chat.defaultModel": "model-router:daily-driver-demo"` を入れて、新しいチャットが最初からルーターで始まるか確認します（ファイル名は小文字。Name のとおり `daily-driver-DEMO` と書いたときの挙動も記録する）。

## 記録表

| 依頼 | route の結果 | モデル | effort | 点数（各 route） | 判断時間 | 期待どおり？ | メモ |
| ---- | ------------ | ------ | ------ | ---------------- | -------- | ------------ | ---- |
| Q1 | | | | | | | |
| Q2 | | | | | | | |
| Q3 | quick | Claude Haiku 4.5 | （なし） | quick 0.88 / everyday 0.11 / deep 0.01 | 1.205 s | ✅ | switching なし。処理 4s。判断モデルは `gpt-6-luna-decisions` |
| E1 | | | | | | | |
| H1 | deep | Claude Opus 5.5 | High | deep 0.99 / everyday 0.01 / quick 0.00 | 947 ms | ✅ | switching なし。19 steps、1m56s、+107 −8。2つの不具合を特定して修正、テスト追加 |
| H2 | | | | | | | |

### Route switching の記録

| 順 | 依頼 | route | 点数 | メモ |
| -- | ---- | ----- | ---- | ---- |
| 1 | Q3 | | | |
| 2 | 続けて | | | |
| 3 | H2 | | | |
| 4 | Q1 | | | |

## 不具合の答え合わせ（H1 用。見せる前に開かないこと）

<details>
<summary>答えを見る</summary>

1. **`done=false` の絞り込み**: サーバーがクエリ文字列 `"false"` をそのままストアに渡し、`Boolean("false")` が `true` になるため、**完了済みの todo が返る**（`src/server.js` と `src/store.js` の `listTodos`）
2. **2 回 complete**: `completeTodo` が `done = !todo.done` と反転するので、**2 回目で未完了に戻り**、`completedAt` も上書きされる（`src/store.js`）

修正の例: サーバー側で `"true"` / `"false"` を真偽値に変換し、`completeTodo` は `done = true` にして、すでに完了済みなら `completedAt` を変えない。

</details>

## リセット

コードの変更を戻す:

```bash
git restore . && git clean -fd
```

ルーターを 0 件に戻す（`daily-driver-demo` を退避）:

```bash
scripts/reset-router.sh
```
