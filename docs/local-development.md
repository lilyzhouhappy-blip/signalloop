# 本地开发启动

## 一次性准备

```bash
cp .env.example .env
pnpm install
pnpm prisma generate --schema ./libraries/nestjs-libraries/src/database/prisma/schema.prisma
```

默认 `.env.example` 使用本地 PostgreSQL、Redis 和 `DISABLE_TEMPORAL=true`。如果需要真正执行定时发布工作流，请使用仓库提供的 Docker Compose，并把该开关改为 `false`。

## 无 Docker 启动核心产品

分别打开三个终端：

```bash
pnpm dev:services
pnpm prisma-db-push
pnpm --filter postiz-backend dev
pnpm --filter postiz-frontend exec next dev -p 4200
```

然后访问：

- 首页：http://localhost:4200/
- 登录：http://localhost:4200/auth/login
- 产品演示：http://localhost:4200/demo
- SignalLoop 工作区原型：http://localhost:4200/demo/workspace（英文界面，浏览器本地数据）
- SignalLoop 共享工作区：http://localhost:4200/workspace（需要登录，PostgreSQL 数据）
- 真实工作台：注册后访问 http://localhost:4200/analytics

`dev:services` 会在 `.local/` 中持久化 PostgreSQL 数据；该目录已加入 `.gitignore`。社交渠道、AI 和支付功能仍需要在 `.env` 中配置对应的第三方凭据。

## Docker 模式

需要完整的 Temporal 定时工作流时：

```bash
docker compose up -d
pnpm prisma-db-push
```

此时将 `DISABLE_TEMPORAL=false`，并使用 Compose 中的 `TEMPORAL_ADDRESS=temporal:7233`。
