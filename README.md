# 沐爪宠物洗护

一个宠物洗护店预约网站，包含 React + TypeScript 前端和 Express + TypeScript 后端。

## 功能

- 宠物洗护店首页展示
- 套餐列表展示
- 根据宠物类型、体型和服务项目实时估价
- 提交预约意向
- 前后端共享 TypeScript 类型

## 技术栈

- Frontend: React, TypeScript, Vite
- Backend: Node.js, Express, TypeScript
- Database: Supabase PostgreSQL
- Tooling: tsx, concurrently

## 项目结构

```text
.
├── assets/              # 页面图片资源
├── server/              # Express 后端
├── shared/              # 前后端共享类型
├── src/                 # React 前端
├── index.html           # Vite 入口
├── package.json
└── vite.config.ts
```

## 本地启动

安装依赖：

```bash
npm install
```

启动前后端开发服务：

```bash
npm run dev
```

启动前需要配置 Supabase PostgreSQL Session Pool 连接串：

```bash
cp .env.example .env
```

然后将 `.env` 里的 `DATABASE_URL` 改成 Supabase 控制台提供的 Session Pool 连接串。

默认地址：

- 前端：http://127.0.0.1:5173/
- 后端：http://127.0.0.1:5174/

## 常用命令

```bash
npm run typecheck
npm run build
```

## API

### `GET /api/health`

后端健康检查。

### `GET /api/services`

获取洗护套餐列表。

### `POST /api/estimate`

根据宠物类型、体型和服务项目获取参考价格。

请求示例：

```json
{
  "petType": "dog",
  "petSize": "small",
  "serviceType": "bath"
}
```

### `POST /api/appointments`

提交预约意向。

请求示例：

```json
{
  "petType": "dog",
  "petSize": "small",
  "serviceType": "bath",
  "visitDate": "2026-06-29",
  "contactName": "王女士",
  "phone": "13800000000"
}
```

## 数据存储

当前版本使用 Supabase PostgreSQL 保存预约表单：

- 套餐和价格数据写在 `server/data.ts`
- 预约表为 `public.appointments`
- 后端通过 `DATABASE_URL` 使用 PostgreSQL Session Pool 写入
- 表结构迁移文件在 `supabase/migrations/20260629000000_create_appointments_table.sql`

不要把真实 `.env` 文件提交到 Git。
