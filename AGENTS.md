# 项目说明

## 项目定位

这是一个宠物洗护店预约网站，品牌名为“沐爪宠物洗护”。项目用于展示门店服务、洗护套餐、护理流程、护理师信息，并提供在线估价和预约意向提交功能。

当前项目是前后端分离结构：

- 前端使用 React、TypeScript、Vite。
- 后端使用 Node.js、Express、TypeScript。
- 前后端共享类型定义放在 `shared/types.ts`。
- 当前已接入 Supabase PostgreSQL。预约表单通过后端 PostgreSQL Session Pool 写入 `public.appointments`。

## 目录结构

```text
.
├── assets/              # 页面图片资源，当前包含首屏宠物洗护图
├── server/              # Express 后端
│   ├── data.ts          # 套餐、价格和时长数据
│   └── index.ts         # API 服务入口
├── shared/              # 前后端共享 TypeScript 类型
│   └── types.ts
├── src/                 # React 前端
│   ├── App.tsx          # 主页面和交互逻辑
│   ├── main.tsx         # React 入口
│   ├── styles.css       # 页面样式
│   └── vite-env.d.ts
├── supabase/migrations/ # Supabase 数据库迁移
├── index.html           # Vite HTML 入口
├── package.json         # 脚本和依赖
├── tsconfig*.json       # TypeScript 配置
└── vite.config.ts       # Vite 配置和 API 代理
```

## 技术栈

- React 19
- TypeScript
- Vite
- Express 5
- Supabase PostgreSQL
- pg
- tsx
- concurrently

## 常用命令

安装依赖：

```bash
npm install
```

同时启动前端和后端开发服务：

```bash
npm run dev
```

首次启动前需要创建 `.env` 并配置 Supabase Session Pool 连接串：

```bash
cp .env.example .env
```

`.env` 示例：

```text
DATABASE_URL="postgresql://postgres.PROJECT_REF:YOUR_PASSWORD@REGION.pooler.supabase.com:5432/postgres?sslmode=require"
```

真实连接串应从 Supabase 控制台获取，不要提交 `.env`。

只启动前端：

```bash
npm run dev:frontend
```

只启动后端：

```bash
npm run dev:backend
```

类型检查：

```bash
npm run typecheck
```

生产构建：

```bash
npm run build
```

预览生产构建：

```bash
npm run preview
```

## 本地服务地址

- 前端默认地址：`http://127.0.0.1:5173/`
- 后端默认地址：`http://127.0.0.1:5174/`

Vite 在 `vite.config.ts` 中配置了代理：

```ts
proxy: {
  "/api": "http://127.0.0.1:5174"
}
```

因此前端代码里可以直接请求 `/api/...`。

## 前端说明

前端主文件是 `src/App.tsx`。

页面主要区域：

- 顶部导航：品牌、锚点导航、电话预约按钮。
- 首屏 hero：使用 `assets/pet-spa-hero.png` 作为背景图。
- 预约估价区：用户选择宠物类型、体型、服务、日期、联系人和电话。
- 套餐区：从后端 `/api/services` 获取服务套餐。
- 流程区：展示四步洗护流程。
- 护理师区：展示护理师和门店承诺。
- 评价区：展示用户反馈。
- 联系区：展示地址、营业时间、电话。

### 前端状态

`App.tsx` 中维护以下核心状态：

- `petType`：宠物类型，取值为 `dog` 或 `cat`。
- `petSize`：体型，取值为 `small`、`medium`、`large`。
- `serviceType`：服务类型，取值为 `bath`、`spa`、`trim`、`style`。
- `visitDate`：期望到店日期，默认是明天。
- `contactName`：联系人，当前默认值为 `小汐`。
- `phone`：联系电话，当前默认值为 `17012345678`。
- `services`：套餐列表。
- `estimate`：当前估价结果。
- `status`：接口连接或预约提交状态。
- `confirmation`：预约提交成功后的返回信息。

### 前端接口调用

前端通过 `requestJson<T>()` 包装 `fetch` 请求。接口失败时会抛出错误，并展示状态文案。

前端启动后会：

1. 请求 `/api/services` 获取套餐列表。
2. 根据 `petType`、`petSize`、`serviceType` 请求 `/api/estimate`。
3. 提交表单时请求 `/api/appointments`。

如果后端不可用，前端会显示本地 fallback 示例数据。

## 后端说明

后端入口是 `server/index.ts`，数据库连接模块是 `server/db.ts`。

后端监听地址：

```ts
app.listen(port, "127.0.0.1", ...)
```

默认端口是 `5174`，也可以通过环境变量 `PORT` 覆盖。

后端启用了：

- `cors()`
- `express.json()`

预约写入通过 `pg` 的连接池完成，连接串来自环境变量 `DATABASE_URL`。该连接串应使用 Supabase PostgreSQL 的 Session Pool 模式。

后端包含基础请求校验：

- `isEstimateRequest()` 校验估价请求。
- `isAppointmentRequest()` 校验预约请求。

## API 列表

### `GET /api/health`

健康检查。

返回示例：

```json
{
  "ok": true,
  "service": "pet-care-api"
}
```

### `GET /api/services`

返回洗护套餐列表。数据来自 `server/data.ts` 中的 `servicePackages`。

### `POST /api/estimate`

根据宠物类型、体型和服务类型返回价格与预计时长。

请求示例：

```json
{
  "petType": "dog",
  "petSize": "small",
  "serviceType": "bath"
}
```

返回示例：

```json
{
  "price": 128,
  "duration": "预计 45-60 分钟。到店后护理师会根据毛结、毛量和宠物状态确认最终方案。"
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

返回内容包含预约编号、提示信息和估价结果。

### `GET /api/appointments`

返回当前后端进程内存中的预约列表。仅适合开发调试。

## 数据和存储

当前使用 Supabase PostgreSQL 保存预约数据。

套餐、价格和时长数据写在 `server/data.ts`：

- `prices`：按宠物类型、体型和服务类型计算价格。
- `durations`：各服务的预计时长说明。
- `servicePackages`：前端套餐卡片展示数据。

预约数据保存在 Supabase 表 `public.appointments` 中。迁移文件：

```text
supabase/migrations/20260629000000_create_appointments_table.sql
```

主要字段：

- `id`：数据库 UUID 主键。
- `appointment_code`：业务预约编号，例如 `APT-...`。
- `pet_type`：宠物类型。
- `pet_size`：体型。
- `service_type`：服务类型。
- `visit_date`：期望到店日期。
- `contact_name`：联系人。
- `phone`：联系电话。
- `estimate_price`：提交时的估价快照。
- `estimate_duration`：提交时的时长说明快照。
- `created_at`：创建时间。

这意味着：

- 后端重启后预约数据不会丢失。
- `/api/appointments` 会从 Supabase PostgreSQL 查询最近 100 条预约。
- `public.appointments` 已开启 RLS，但没有开放前端匿名访问策略；写入由后端数据库连接完成。

## 共享类型

共享类型在 `shared/types.ts`：

- `PetType`：`dog` 或 `cat`
- `PetSize`：`small`、`medium`、`large`
- `ServiceType`：`bath`、`spa`、`trim`、`style`
- `ServicePackage`
- `EstimateRequest`
- `EstimateResponse`
- `AppointmentRequest`
- `AppointmentResponse`

前端和后端都依赖这些类型，修改字段时要同步检查两边。

## 样式和视觉

样式集中在 `src/styles.css`。

主要视觉特征：

- 色彩以薄荷绿、珊瑚红、暖黄色、深墨绿为主。
- 卡片圆角统一为 8px。
- 首屏使用真实宠物洗护场景图作为背景。
- 页面支持桌面和移动端响应式布局。

关键样式变量：

```css
--mint: #6bc7b8;
--mint-dark: #237a71;
--coral: #ff7b67;
--yellow: #ffd36a;
--ink: #203431;
--paper: #fbfaf6;
```

注意：当前 `src/styles.css` 中 `.eyebrow` 背景仍使用 `var(--yellow)`，如果要恢复之前的天蓝色评论修改，需要将它改成类似 `#7dd3fc`。

## TypeScript 配置

根 `tsconfig.json` 使用 project references：

- `tsconfig.app.json`：前端配置，`moduleResolution` 为 `Bundler`，`jsx` 为 `react-jsx`。
- `tsconfig.server.json`：后端配置，`module` 和 `moduleResolution` 为 `NodeNext`，输出目录为 `dist-server`。

因为后端使用 NodeNext，后端相对导入需要使用 `.js` 扩展名，例如：

```ts
import { durations } from "./data.js";
import type { EstimateRequest } from "../shared/types.js";
```

## Git 和忽略文件

`.gitignore` 忽略：

- `node_modules/`
- `dist/`
- `dist-server/`
- `.env`
- `.env.local`
- `.DS_Store`
- `*.log`

不要提交依赖目录或构建产物。

## 当前注意事项

- 项目已经绑定远程仓库 `https://github.com/melissa-44/pet_care.git`。
- 当前分支是 `main`。
- `ANGENTS.md` 是之前误拼写的文件名，本次会被清空。
- 新的项目说明文件应使用正确文件名 `AGENTS.md`。
- `src/App.tsx` 当前包含默认联系人和电话，适合演示，但正式项目中通常应改为空字符串。
- 当前后端依赖 `DATABASE_URL`。如果未配置，预约写入和列表读取会返回 503。
- 如果要扩展真实业务，建议增加预约管理后台、身份认证和更完整的手机号校验。

## 开发建议

- 修改 API 字段时，先改 `shared/types.ts`，再同步前端和后端。
- 修改套餐或价格时，优先改 `server/data.ts`。
- 修改页面文案和布局时，主要看 `src/App.tsx`。
- 修改视觉样式时，主要看 `src/styles.css`。
- 每次提交前建议运行：

```bash
npm run typecheck
npm run build
```
