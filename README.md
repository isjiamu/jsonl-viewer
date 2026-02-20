# JSONL Viewer

一个用于可视化 LLM 对话日志的 Web 工具。支持 **Claude Code** 和 **OpenAI** 两种 JSONL 格式，提供对话回放、Token 用量分析、工具调用追踪三大视图。

## 功能特性

### 对话视图

- 气泡式聊天界面，区分用户 / 助手 / 系统消息
- 支持 Thinking（思维链）、Tool Use（工具调用）、Tool Result（工具结果）等内容块的结构化展示
- 全文搜索、系统消息显示/隐藏切换
- 工具调用参数和结果可折叠展开

### 分析仪表盘

- 4 张统计卡片：总 Token、输入/输出 Token、缓存命中率
- 每轮 Token 用量柱状图（输入 / 输出 / 缓存读取 / 缓存创建）
- 累计 Token 消耗趋势折线图
- 模型分布饼图
- Top 10 工具调用排行

### 工具追踪

- 时间线视图展示所有工具调用
- 按工具名称、成功/失败状态筛选
- 展开查看输入参数和返回结果

### Claude Code 集成

- 启动后自动扫描 `~/.claude/projects/` 目录
- 左侧边栏按项目分组显示所有历史会话
- 智能提取会话标题（从首条用户消息中提取）
- 点击即可查看，无需手动上传

### 手动上传

- 右上角上传按钮，支持手动加载任意 JSONL 文件
- 自动检测文件格式（Claude Code / OpenAI）

## 支持的格式

### Claude Code JSONL

Claude Code CLI 生成的会话日志，位于 `~/.claude/projects/` 目录下：

```jsonl
{"type":"user","uuid":"...","parentUuid":"...","sessionId":"...","timestamp":"...","message":{"role":"user","content":[{"type":"text","text":"..."}]}}
{"type":"assistant","uuid":"...","parentUuid":"...","timestamp":"...","message":{"role":"assistant","content":[{"type":"text","text":"..."},{"type":"tool_use","name":"Bash","input":{...}}],"model":"claude-sonnet-4-20250514","usage":{"input_tokens":1234,"output_tokens":567}}}
```

**支持的内容块类型：**
- `text` — 文本消息
- `thinking` — 思维链推理
- `tool_use` — 工具调用（含工具名和参数）
- `tool_result` — 工具返回结果（含成功/失败状态）

### OpenAI JSONL

OpenAI Chat Completions 格式：

```jsonl
{"messages":[{"role":"user","content":"..."},{"role":"assistant","content":"..."}],"model":"gpt-4","usage":{"prompt_tokens":100,"completion_tokens":200}}
```

也支持单条消息格式：

```jsonl
{"role":"user","content":"Hello"}
{"role":"assistant","content":"Hi there!"}
```

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/<your-username>/jsonl-viewer.git
cd jsonl-viewer

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

打开浏览器访问 `http://localhost:5173`，左侧边栏会自动加载本地 Claude Code 会话记录。

### 构建生产版本

```bash
npm run build
npm run preview
```

> **注意：** 会话自动加载功能（`/api/sessions`）依赖 Vite 开发服务器插件，仅在 `npm run dev` 模式下可用。生产构建版本需要手动上传 JSONL 文件。

## 项目结构

```
jsonl-viewer/
├── src/
│   ├── App.tsx                          # 根组件，整体布局
│   ├── main.tsx                         # 应用入口
│   ├── index.css                        # Tailwind CSS 入口
│   ├── types/
│   │   ├── index.ts                     # 统一数据模型
│   │   ├── api.ts                       # API 响应类型
│   │   ├── claude-code.ts               # Claude Code 原始格式类型
│   │   └── openai.ts                    # OpenAI 原始格式类型
│   ├── parsers/
│   │   ├── index.ts                     # 解析入口，格式路由
│   │   ├── auto-detect.ts               # 格式自动检测
│   │   ├── claude-code-parser.ts        # Claude Code 解析器
│   │   ├── openai-parser.ts             # OpenAI 解析器
│   │   └── utils.ts                     # 解析工具函数
│   ├── store/
│   │   └── index.ts                     # Zustand 状态管理
│   └── components/
│       ├── Sidebar.tsx                  # 左侧会话列表
│       ├── FileUpload.tsx               # 文件上传按钮
│       ├── TabBar.tsx                   # 标签栏切换
│       ├── conversation/
│       │   ├── ConversationView.tsx      # 对话主视图
│       │   ├── MessageBubble.tsx         # 消息气泡
│       │   ├── ContentBlockRenderer.tsx  # 内容块渲染器
│       │   └── CollapsibleSection.tsx    # 可折叠区域
│       ├── analytics/
│       │   ├── AnalyticsDashboard.tsx    # 分析仪表盘
│       │   └── StatCard.tsx             # 统计卡片
│       └── tools/
│           ├── ToolTraceView.tsx         # 工具追踪视图
│           └── ToolTimelineItem.tsx      # 工具时间线条目
├── vite.config.ts                       # Vite 配置 + 本地 API 插件
├── tailwind.config.js                   # Tailwind 配置
├── tsconfig.json                        # TypeScript 配置
├── package.json
└── index.html
```

## 技术栈

| 层面 | 技术 |
|------|------|
| UI 框架 | React 18 + TypeScript 5.8 |
| 构建工具 | Vite 6 |
| 样式 | Tailwind CSS 3 |
| 状态管理 | Zustand 5 |
| 图表 | Recharts 2 |
| 图标 | Lucide React |
| 日期处理 | date-fns 3（含中文本地化） |

## 架构说明

### 数据流

```
JSONL 文件/API → auto-detect (格式检测) → Parser (解析) → Conversation (统一模型) → Zustand Store → React 组件
```

### 格式检测策略

解析器会检查前 30 行 JSON 数据来判断格式：

- **Claude Code：** 包含 `type` 字段 + `uuid` / `parentUuid` / `sessionId`，或 `type` 为 `file-history-snapshot` / `summary` 等已知类型
- **OpenAI：** 包含 `messages` 数组或顶层 `role` 字段
- **兜底：** 尝试用 Claude Code 解析器解析，如果能提取出消息则采用

### Claude Code 消息去重

Claude Code 会为同一条助手消息发出多次增量更新（相同 UUID），解析器使用 Map 以 UUID 为键去重，保留最新版本。

### 本地文件访问

纯前端无法直接读取文件系统。通过 Vite `configureServer` 插件在开发模式下提供两个 API：

- `GET /api/sessions` — 扫描 `~/.claude/projects/`，返回按项目分组的会话列表
- `GET /api/session-content?path=<path>` — 读取指定 JSONL 文件内容（仅允许 `~/.claude/` 路径）

## 开发命令

```bash
npm run dev      # 启动开发服务器（含本地会话 API）
npm run build    # TypeScript 检查 + 生产构建
npm run check    # 仅 TypeScript 类型检查
npm run lint     # ESLint 代码检查
npm run preview  # 预览生产构建
```

## License

MIT
