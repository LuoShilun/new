# 工单管理系统

企业级工单管理后台，支持工单的创建、查询、更新、删除，并配套数据统计看板。采用前后端分离架构，数据持久化存储。

## 技术栈

### 后端
| 技术 | 用途 |
|------|------|
| Python 3.11+ | 运行环境 |
| FastAPI | Web 框架（自动生成 Swagger 文档） |
| SQLAlchemy 2.0 | ORM |
| SQLite | 数据库（文件存储，零配置） |

### 前端
| 技术 | 用途 |
|------|------|
| React 18 + TypeScript | UI 框架 |
| Vite | 构建工具 |
| Ant Design 5 | UI 组件库 |
| Zustand | 状态管理 |
| Axios | HTTP 客户端 |
| ECharts | 图表（柱状图、折线图） |
| react-router-dom | 路由 |

## 项目结构

```
newProject/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI 入口、CORS、全局异常处理
│   │   ├── config.py               # 环境变量配置
│   │   ├── database.py             # SQLAlchemy 引擎和会话
│   │   ├── models/                 # User & Ticket ORM 模型
│   │   ├── schemas/                # Pydantic 请求/响应模型
│   │   ├── controllers/            # 路由层
│   │   ├── services/               # 业务逻辑层
│   │   ├── repositories/           # 数据访问层
│   │   └── utils/                  # 统一响应格式
│   ├── seed_data.py                # 种子数据（8 用户 + 36 工单）
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.tsx                 # 路由和布局
│   │   ├── api/client.ts           # Axios 实例
│   │   ├── types/index.ts          # TypeScript 类型定义
│   │   ├── store/                  # Zustand 状态管理
│   │   ├── pages/                  # 页面组件
│   │   └── components/             # 通用组件
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## 本地启动

### 环境要求
- Python 3.11+
- Node.js 18+
- npm

### 后端

```bash
# 进入后端目录
cd backend

# 安装依赖
pip install -r requirements.txt

# 初始化种子数据（创建 8 个用户 + 36 条工单）
python seed_data.py

# 启动服务
uvicorn app.main:app --host 0.0.0.0 --port 8000

# API 地址：http://localhost:8000
# Swagger 文档：http://localhost:8000/docs
```

### 前端

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 浏览器打开 http://localhost:5173
```

## 环境变量配置

将 `backend/.env.example` 复制为 `backend/.env`：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `DATABASE_URL` | `sqlite:///./tickets.db` | 数据库连接字符串 |
| `HOST` | `0.0.0.0` | 服务监听地址 |
| `PORT` | `8000` | 服务端口 |

如需切换为 PostgreSQL：

```
DATABASE_URL=postgresql://user:password@localhost:5432/tickets
```

## API 接口

| 方法 | 路径 | 说明 | 查询参数 |
|------|------|------|----------|
| GET | `/api/tickets` | 工单列表（分页） | `page`, `page_size`, `status`, `priority`, `assignee_id`, `start_date`, `end_date`, `sort_order` |
| POST | `/api/tickets` | 创建工单 | — |
| GET | `/api/tickets/{id}` | 工单详情 | — |
| PUT | `/api/tickets/{id}` | 更新工单 | — |
| DELETE | `/api/tickets/{id}` | 删除工单 | — |
| GET | `/api/users` | 用户列表 | — |
| GET | `/api/dashboard/stats` | 统计概览（总数/待处理/逾期/完成率） | — |
| GET | `/api/dashboard/charts` | 图表数据（负责人分布 + 7日趋势） | — |

所有响应格式统一：

```json
{
  "code": 200,
  "message": "success",
  "data": { ... }
}
```

交互式 API 文档请访问 `/docs`（启动后端后）。

## 种子数据

- **8 个用户**：2 个管理员 + 6 个普通成员
- **36 条工单**：涵盖多种状态（待处理/进行中/已解决/已关闭）、优先级（低/中/高/紧急）和截止日期（含逾期工单）
