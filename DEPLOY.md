# Aetheria Online — スタンドアロン起動 & 外部公開ガイド

AI Studio の画面を挟まずに、ブラウザやホーム画面のアプリ（PWA）として直接プレイするための手順です。

---

## なぜ AI Studio では `.web.app` ではなく `.run.app` で表示されるのか？

AI Studio のアプリプレビュー環境は、Google Cloud のマネージドコンテナ実行基盤である **Cloud Run**（`*.run.app`）上で自動実行・公開されています。そのため、初期状態では AI Studio 固有のプレビュー URL (`https://ais-...run.app`) が割り当てられます。

一方で、ご自身の Firebase プロジェクトの **Firebase Hosting** を使用して `.web.app`（例: `https://tribal-device-jvc14.web.app`）や `.firebaseapp.com` の正式なドメインで公開したい場合は、以下の手順（方法1.5）に従って数分でデプロイ可能です。

---

## 方法1：公開URLからそのまま PWA インストールして遊ぶ（最も手軽）

1. AI Studio の共有 URL（例：`https://ais-pre-...run.app`）を **Google Chrome / Edge / Safari** で直接開きます。
2. タイトル画面の **「アプリとしてインストール」** ボタン（または iOS Safari の "共有" → "ホーム画面に追加"）をクリックします。
3. デスクトップやスマホのホーム画面に **Aetheria** アイコンが追加され、以降は AI Studio を開かずに単体アプリ（アドレスバー非表示）で遊べます。

---

## 方法1.5：Firebase Hosting にデプロイして `.web.app` ドメインで公開する

同梱の `firebase.json` を利用して、ご自身の Firebase プロジェクトの `.web.app` ドメインに直接デプロイする手順です。

1. **Firebase CLI のインストールとログイン**
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
2. **プロジェクトの紐付け**
   ```bash
   firebase use --add
   ```
   （お持ちの Firebase プロジェクト ID、または `tribal-device-jvc14` を選択）
3. **ビルドとデプロイ**
   ```bash
   npm run build
   firebase deploy
   ```
4. **完了確認**
   - デプロイ成功後、コンソールに表示される `https://<your-project-id>.web.app` から、AI Studio を介さずに直接 `.web.app` ドメインでゲームにアクセスできるようになります。
   - **Google ログインを使う場合の注意**: Firebase Console → **Authentication** → **Settings** → **Authorized domains** に、ご自身の `<your-project-id>.web.app` が追加されていることを確認してください。

---

## 方法2：自分の PC や外部サーバー（Cloud Run / Render / Railway 等）で起動する

### 1. 依存関係のインストールとビルド
```bash
npm install
npm run build
```

### 2. 環境変数（`.env` またはホスティング先の設定）
`.env.example` を参考に以下を設定します（Firebase 認証＋PostgreSQL を維持する場合）。

- `PORT`: 待受ポート（省略時は `3000`）
- **PostgreSQL**:
  - `DATABASE_URL`（例: `postgresql://user:pass@host:5432/dbname?sslmode=require`）、または `SQL_HOST` / `SQL_USER` / `SQL_PASSWORD` / `SQL_DB_NAME`
  - 外部ホスティングで SSL 接続が必要な場合は `PG_SSL=true`
- **Firebase Admin（トークン検証用）**:
  - GCP / Cloud Run 上で動かす場合は標準認証（ADC）がそのまま使われます。
  - Render / Railway / 自宅 PC など GCP 外で動かす場合は、Firebase Console の「サービス アカウント」から秘密鍵 JSON を発行し、1行の文字列として `FIREBASE_SERVICE_ACCOUNT_JSON` に設定します。

### 3. テーブル作成とサーバー起動
```bash
npx drizzle-kit push --config=src/db/drizzle.config.ts
npm start
```
コンテナで運用する場合は同梱の `Dockerfile` をそのまま利用できます。

### 4. Google ログインを有効にするための最後の設定（重要）
新しい独自ドメイン（または `localhost` 以外の URL）で Google ログインを使う場合：
1. **Firebase Console** → **Authentication** → **Settings** → **Authorized domains（承認済みドメイン）** を開きます。
2. デプロイ先のドメイン（例: `your-game.onrender.com` や独自ドメイン）を追加します。
