# question-data-maker

特定フォーマットの Excel データを出力するサービス。

## 構成

- **backend/** — Python 3.14 / FastAPI / SQLAlchemy / Alembic / openpyxl (uv 管理)
- **frontend/** — TypeScript / React 19 / Vite
- **DB** — SQLite (ファイルは `backend/data/app.db`、Docker ボリュームで永続化)

## ローカル起動

```sh
make up        # build + バックグラウンド起動
make logs      # ログ追従
make down      # 停止
```

- バックエンド: <http://localhost:8000> (`/health`, `/docs`)
- フロントエンド: <http://localhost:5173>

フロントエンドの `/api/*` は Vite の dev proxy 経由で `backend:8000` に転送されます。

`./backend` と `./frontend` はコンテナ内に bind mount されており、編集はそのままホットリロードに反映されます。

## Make ターゲット

`make help` で全一覧。よく使うもの:

| target | 内容 |
| --- | --- |
| `make up` / `make up-fg` | バックグラウンド / フォアグラウンドで起動 |
| `make down` | 停止 |
| `make clean` | down + volume 削除 (SQLite データ含めて全消去) |
| `make rebuild` | キャッシュ無し再ビルド |
| `make logs` / `logs-backend` / `logs-frontend` | ログ追従 |
| `make sh-backend` / `make sh-frontend` | コンテナ内シェル |
| `make migrate` | `alembic upgrade head` |
| `make migration name="..."` | `alembic revision --autogenerate` |
| `make downgrade` | 1 リビジョン戻す |
| `make lint` / `make fmt` / `make test` | backend の ruff / pytest |

## マイグレーション (Alembic)

```sh
make migration name="init"   # モデル変更後に自動生成
make migrate                 # 適用
```

## 直接実行 (Docker を使わない場合)

### Backend

```sh
cd backend
uv sync
uv run uvicorn app.main:app --reload
```

### Frontend

```sh
cd frontend
npm install
npm run dev
```
