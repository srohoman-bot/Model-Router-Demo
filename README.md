# Model-Router-Demo

VS Code 1.149 の **Model router 設定エディタ**（Experimental）を試すための、小さな Todo API です。
Qiita 記事「[YAML を書かなくていい！VS Code 1.149 の Model router 設定エディタで、自分専用ルーターを GUI で作る](https://github.com/shahin99991/Qiita-github/tree/main/vscode-1-149-model-router-gui)」のデモ検証用です。

- Node.js 20 以上（依存パッケージなし）
- 振り分けの確認に使う、**軽い依頼**と**重い依頼**の両方が作れるように、気づきにくい不具合を2つ入れてあります
- ルーターは、**フォーム（Model Routers エディタ）で作る**のが本番です。`router/` の YAML は、できあがりの比較用とやり直し用です

## セットアップ

```bash
git clone https://github.com/srohoman-bot/Model-Router-Demo.git
cd Model-Router-Demo
npm test        # 4 件パスする
npm start       # http://localhost:3000
```

## Model router を有効にする

`.vscode/settings.json` に、次の設定を入れてあります（このフォルダーを開けば効きます）。

```json
{
  "chat.copilot.modelRouter.enabled": true
}
```

効かない場合は、ユーザーの `settings.json` に同じ行を足してください。**Copilot** のチャット（Chat ビューか Agents ウィンドウ）で使います。

## デモの進め方

1. このフォルダーを VS Code で開く
2. `Chat: Manage Language Models` → **Model Routers** → **Add Router** で `daily-driver-DEMO` を作る
3. 作ったルーターを選んで、軽い依頼・重い依頼を送り、ルーティング行を見る

フォームに入れる値、依頼文、期待する route、記録表は [docs/DEMO.md](docs/DEMO.md) にあります。

## ファイル

| パス | 内容 |
| ---- | ---- |
| `router/daily-driver-demo.model-router.yaml` | フォームで作ったときの「できあがり」の見本（everyday / quick / deep の3 route。`display-name` と正確なモデル ID が入る） |
| `scripts/install-router.sh` | 見本を `~/.agents/model-routers/` にコピーする（すでにあれば止まる。`--force` で上書き） |
| `scripts/reset-router.sh` | `daily-driver-demo` を退避して、ルーターが 0 件の状態に戻す |
| `docs/DEMO.md` | デモ手順、依頼文、記録表、不具合の答え合わせ |

> YAML の `claude-sonnet-5.5` / `claude-haiku-4.5` / `claude-opus-5.5` は、自分のアカウントで使えるモデルに合わせてください。使えない route は飛ばされます。チャットで `/model-router` に「このルーターを check して」と頼むと、使えるモデルの一覧も出ます。

## API

| メソッド | パス | 内容 |
| -------- | ---- | ---- |
| GET | `/todos?done=true\|false` | 一覧（絞り込みは任意） |
| POST | `/todos` | 作成（`{"title": "..."}`） |
| POST | `/todos/:id/complete` | 完了にする |
| DELETE | `/todos/:id` | 削除 |
