.DEFAULT_GOAL := help

COMPOSE  := docker compose
BACKEND  := $(COMPOSE) exec backend
FRONTEND := $(COMPOSE) exec frontend

.PHONY: help
help: ## このヘルプを表示
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'

# ---- compose -------------------------------------------------------------
.PHONY: up
up: ## バックグラウンドで起動 (build 含む)
	$(COMPOSE) up --build -d

.PHONY: up-fg
up-fg: ## フォアグラウンドで起動
	$(COMPOSE) up --build

.PHONY: down
down: ## 停止して削除
	$(COMPOSE) down

.PHONY: clean
clean: ## down + volume 削除 (SQLite 等のデータも全消去)
	$(COMPOSE) down -v

.PHONY: build
build: ## イメージをビルド
	$(COMPOSE) build

.PHONY: rebuild
rebuild: ## キャッシュ無しで再ビルド
	$(COMPOSE) build --no-cache

.PHONY: restart
restart: ## 全サービス再起動
	$(COMPOSE) restart

.PHONY: ps
ps: ## サービス状態
	$(COMPOSE) ps

.PHONY: logs
logs: ## 全サービスのログ追従
	$(COMPOSE) logs -f --tail=100

.PHONY: logs-backend
logs-backend: ## backend ログ追従
	$(COMPOSE) logs -f --tail=100 backend

.PHONY: logs-frontend
logs-frontend: ## frontend ログ追従
	$(COMPOSE) logs -f --tail=100 frontend

# ---- shells --------------------------------------------------------------
.PHONY: sh-backend
sh-backend: ## backend コンテナにシェル
	$(BACKEND) bash

.PHONY: sh-frontend
sh-frontend: ## frontend コンテナにシェル
	$(FRONTEND) sh

# ---- alembic -------------------------------------------------------------
.PHONY: migrate
migrate: ## DB を最新まで適用 (alembic upgrade head)
	$(BACKEND) alembic upgrade head

.PHONY: migration
migration: ## マイグレーション自動生成: make migration name="add users"
	@test -n "$(name)" || (echo 'usage: make migration name="..."' && exit 1)
	$(BACKEND) alembic revision --autogenerate -m "$(name)"

.PHONY: downgrade
downgrade: ## 1 リビジョン戻す
	$(BACKEND) alembic downgrade -1

# ---- seed ----------------------------------------------------------------
.PHONY: seed-masters
seed-masters: ## init.sql から単元・領域マスタを取り込む (upsert)
	docker cp ./backend/data/seeds/init.sql question-data-maker-backend-1:/app/data/seeds/init.sql
	$(BACKEND) python -m app.scripts.seed_masters --path /app/data/seeds/init.sql

.PHONY: seed-masters-truncate
seed-masters-truncate: ## マスタを全削除してから取り込む
	docker cp ./backend/data/seeds/init.sql question-data-maker-backend-1:/app/data/seeds/init.sql
	$(BACKEND) python -m app.scripts.seed_masters --path /app/data/seeds/init.sql --truncate

# ---- backend QA ----------------------------------------------------------
.PHONY: lint
lint: ## ruff check
	$(BACKEND) ruff check .

.PHONY: fmt
fmt: ## ruff format + autofix
	$(BACKEND) ruff format .
	$(BACKEND) ruff check --fix .

.PHONY: test
test: ## backend pytest
	$(BACKEND) pytest
