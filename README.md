# ソフトテニスIQ

**Soft Tennis IQ** — five tools for soft tennis players in one app:

- **Type Check** — 12 questions sort your play style into one of 30 types, with the partner type you pair best with (just for fun)
- **Situation Quiz** — one tactics question a day from our short videos (3 choices), with the right movement animated and explained
- **Rule Drill** — quizzes on the official rules, each citing the article it is based on
- **Formation Lab** — place players on a court diagram and share the layout as a link
- **Match Notebook** — log points courtside and see your patterns

**Use it:** https://omicreate.github.io/softtennis-iq/ (Japanese, free, no sign-up, works offline).
Built with React + TypeScript + Vite as a PWA. Unit tests (Vitest) run on every push before deploying to GitHub Pages; Playwright covers end-to-end checks.
*Soft tennis* is a racket sport played with a soft rubber ball, born in Japan.

*The rest of this README is in Japanese.*

---

ソフトテニスIQ（Instagram・Threads・YouTube @softtennis_iq）のアプリです。タイプ診断（用具適合ガイド付き）・局面クイズ・ルールドリル・陣形ラボ・試合ノートの5つの道具に加え、顧問・指導サポートを備えています。

- 公開URL: https://omicreate.github.io/softtennis-iq/
- 画面: `#/`（ホーム）・`#/type`（タイプ診断・用具適合ガイド。`/t/<タイプ>` タイプ紹介。共有リンクは `?src=type_share#/type/t/<タイプ>`）・`#/quiz`（局面クイズ。`/archive` 過去の問題・`/record` 記録）・`#/drill`（ルールドリル。`/review` 振り返り・`/record` 記録）・`#/jinkei`（陣形ラボ。`/setup` 陣形・`/save` 保存・共有）
- `#/note`（試合ノート。`/analysis` 分析・`/history` 履歴・`/menu` 試合・`/new` 新しい試合・`/edit`・`/archive` 保存済み試合・`/summary` サマリー画像）
- `#/advisor`（顧問・指導サポート。練習メニュー作成・`/guide` 基本と安全・`/letter` 新入部員への用具案内文）
- 陣形ラボの共有リンクは `?layout=…#/jinkei`。`?layout=` だけで開かれたときも陣形ラボを開く

## 移行の状況

| 道具 | 状況 | 旧アプリ |
|---|---|---|
| 局面クイズ | このアプリで新しく追加（旧アプリなし） | — |
| ルールドリル | このアプリで動く（新デザイン） | https://omicreate.github.io/soft-tennis-rule-drill/ （転送） |
| 陣形ラボ | このアプリで動く（新デザイン、2026-10-03） | https://omicreate.github.io/jinkei-lab/ （転送） |
| 試合ノート | このアプリで動く（新デザイン、2026-10-03） | https://omicreate.github.io/soft-tennis-note/ （転送） |

旧アプリと同じドメイン（omicreate.github.io）なので、端末内の記録は同じ保存キーでそのまま引き継ぎます。ルールドリルは `soft-tennis-rule-drill-progress-v1`、陣形ラボは `sti-court-slots`（配置メモリ）・`sti-court-junior`、試合ノートは `soft-tennis-logger-state-v1`（今の試合）・`soft-tennis-logger-archive-v1`（保存済み試合）。局面クイズは新しく `stiq-quiz-v1` に保存します。

## デザイン

- 色と書体は動画テンプレートと同じ（`src/design/tokens.css`）。強調色はボールの黄緑だけ。自チーム＝黄、相手＝白、失点・守備の穴＝赤。
- ボールの絵は縫い目のない軟式球。硬式テニスボールの表現（縫い目・フェルト・🎾）は使わない。
- 試合ノートは屋外で使うので、明るい「日なたモード」（`.theme-sun`）。スコアだけナイター色。

## 構成

- Vite + React + TypeScript。ビルド後は静的配信のみ（サーバーなし）
- `src/design/` 共通トークンと部品のスタイル
- `src/shell/` ホーム・画面の切り替え（ハッシュ）・流入計測
- `src/tools/jinkei/` 陣形ラボ（`geometry.ts` 座標・距離・到達目安、`presets.ts` 監修済み基準配置、`slots.ts` 配置メモリ、`layoutShare.ts` 共有リンク、`CourtCanvas.tsx` コート描画、`Jinkei.tsx` 画面）
- `src/tools/note/` 試合ノート。`engine/` は旧アプリの計算・保存・CSV・バックアップ・サマリー画像をほぼそのまま移したJS（`engine.d.ts` で型付け）。旧アプリの匿名化した実試合データで、分析値が一致することをテストしている（`note.test.ts`）
- `src/tools/quiz/` 局面クイズ（`questions.json` 動画を公開済みの問題だけを台本から書き出したもの、`logic.ts` 今日の1問と記録、`QuizCourt.tsx` 正解の動きの描画、`Quiz.tsx` 画面）
- `src/tools/drill/` ルールドリル（`questions.ts` 問題、`sources.ts` 出典、`logic.ts` 出題と記録、`Drill.tsx` 画面）
- `public/sw.js` オフライン対応。キャッシュ一覧はビルド時に `scripts/build-sw.mjs` が埋め込む。キャッシュの掃除は自分の接頭辞（`softtennis-iq-`）だけ
- アイコンは `public/icon.svg` を直して `npm run icons`

## 流入計測

`?src=` 付きで開いたときだけ、面の識別子とアプリ名を集計用の Google Apps Script へ1回送ります。アプリ名は旧アプリと同じ名前（ドリルなら `soft-tennis-rule-drill`）で送り、数値シートの集計を続けます。学習記録や入力内容は送りません。ブラウザの「追跡しない」（Do Not Track・Global Privacy Control）がオンのときは送りません。

タイプ診断だけは、開いた（`open`・同じタブで1回）・はじめた（`start`・やり直しも毎回）・12問答え終えた（`finish`）・結果を共有した（`share`）の回数を、`app=softtennis-type&ev=…&v=…` の形で同じ受け口へ送ります（`src/shell/track.ts` の `countEvent`）。答え・結果のタイプ・リンクの印は送りません。「送らない」を選んだとき・追跡しない設定のとき・開発中は送りません。

## 確認方法

```sh
npm install
npm test            # 単体テスト（局面クイズの問題データ・ルール問題・陣形計算・試合ノートの回帰・公開情報チェック）
npm run build
npm run test:e2e    # スマホ幅での操作テスト（ビルド後。初回は npx playwright install chromium）
npm run test:all    # 上の3つをまとめて
npm run dev
```

- 公開（push）時は GitHub Actions が単体テストを通してからビルドする
- 依存を足す・上げるときは `npx npm@10 install`（CI と同じ npm 10）で package-lock.json を更新する。lock がずれていると公開の CI が `npm ci` で止まる
- 共有用の画像は `scripts/ogp.html` を直して `npm run ogp`
- 書体（Noto Sans JP・Outfit）は @fontsource で同梱。オフラインでも同じ見た目

問題を直すときは [docs/update-rules.md](docs/update-rules.md) の手順に従います。

## License / 権利

- **Code:** MIT — see [LICENSE](LICENSE).
- **Characters, artwork, audio, questions and other content:** © 2026 omicreate, all rights reserved — see [NOTICE.md](NOTICE.md).

コードは MIT ライセンスで自由に使えます。キャラクター・絵・音声・問題などの中身は対象外です（[NOTICE.md](NOTICE.md)）。
