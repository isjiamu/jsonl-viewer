# JSONL Viewer

**将 LLM 对话日志变成可阅读、可分析、可追溯的可视化界面。**

当你用 Claude Code、OpenAI API 或其他 LLM 工具进行开发时，每一轮对话都会被记录为 JSONL 格式的日志文件。这些日志包含了完整的上下文——用户的提问、模型的推理过程、工具调用的细节、Token 消耗的数据——但它们的原始格式几乎不可能直接阅读。

JSONL Viewer 解决的就是这个问题。它将杂乱的 JSON 行转化为三种直观的视图：**对话回放**、**用量分析**、**工具追踪**。

## 它是怎么工作的

启动后，JSONL Viewer 会自动扫描你本地的 `~/.claude/projects/` 目录，发现所有 Claude Code 的历史会话，按项目分组展示在左侧边栏。每个会话都会智能提取首条用户消息作为标题——你不需要记住任何 UUID，一眼就能找到想看的对话。

点击任意会话，右侧立即渲染完整的对话内容。用户消息显示为蓝色气泡，助手回复显示为白色卡片。模型的 **Thinking（思维链推理）** 以紫色左边框标注，**Tool Use（工具调用）** 和 **Tool Result（工具结果）** 以结构化卡片展示参数和返回值，成功显示为绿色，失败显示为红色。

切换到「分析」标签页，你会看到这轮对话的 Token 消耗全貌：总量、输入/输出分布、缓存命中率、每一轮的用量变化趋势、使用了哪些模型、调用了哪些工具。

切换到「工具追踪」标签页，所有工具调用以时间线形式排列，支持按工具名称和执行状态筛选。展开任意一条，可以看到完整的输入参数和返回结果。

你也可以通过右上角的上传按钮手动加载任意 JSONL 文件——不限于 Claude Code 格式，OpenAI 的对话日志同样支持。格式检测是自动完成的。

## 快速开始

### 环境要求

- **Node.js** >= 18
- **npm** >= 9

### 安装

```bash
git clone https://github.com/isjiamu/jsonl-viewer.git
cd jsonl-viewer
npm install
```

### 启动

```bash
npm run dev
```

浏览器打开 [http://localhost:5173](http://localhost:5173)，左侧边栏会自动加载你本地的 Claude Code 会话记录。

### 验证

如果一切正常，你应该能看到：

1. 左侧边栏列出按项目分组的会话列表，每个会话都有中文标题
2. 点击任意会话，右侧展示完整的对话气泡
3. 顶部三个标签页可以切换：对话 / 分析 / 工具追踪

> **提示：** 如果左侧边栏为空，可能是你的机器上没有安装 Claude Code，或者 `~/.claude/projects/` 目录下没有会话记录。你可以通过右上角的上传按钮手动加载 JSONL 文件。

## 三大视图

### 1. 对话视图

以气泡式聊天界面还原完整的对话过程。

- **用户消息**：蓝色渐变气泡，右对齐
- **助手回复**：白色卡片，左对齐，附带模型名称和 Token 用量
- **系统消息**：居中显示的灰色胶囊
- **Thinking 块**：紫色左边框装饰，可折叠展开
- **Tool Use 块**：蓝色标签卡片，展示工具名称和参数
- **Tool Result 块**：绿色（成功）/ 红色（失败）状态卡片
- **搜索**：顶部搜索框支持全文检索
- **系统消息切换**：一键显示/隐藏 `isMeta` 系统消息

### 2. 分析仪表盘

四张统计卡片 + 四张图表，覆盖 Token 消耗的完整分析。

| 图表 | 说明 |
|------|------|
| 统计卡片 | 总 Token、输入 Token、输出 Token、缓存命中率 |
| 柱状图 | 每一轮的 Token 用量分布（输入 / 输出 / 缓存读取 / 缓存创建） |
| 折线图 | 累计 Token 消耗趋势 |
| 饼图 | 模型使用分布 |
| 横向柱状图 | Top 10 工具调用排行 |

### 3. 工具追踪

以时间线形式展示所有工具调用的完整记录。

- 按**工具名称**筛选（多选）
- 按**执行状态**筛选（全部 / 成功 / 失败）
- 展开查看输入参数（JSON 格式化）和返回结果
- 失败的调用以红色高亮标注

## 支持的格式

JSONL Viewer 通过分析文件前 30 行的结构来自动检测格式，无需手动指定。

### Claude Code

Claude Code CLI 产生的会话日志，默认位于 `~/.claude/projects/<project-dir>/<session-id>.jsonl`。

```jsonl
{"type":"user","uuid":"abc-123","sessionId":"sess-1","timestamp":"2025-01-01T00:00:00Z","message":{"role":"user","content":[{"type":"text","text":"帮我写一个排序函数"}]}}
{"type":"assistant","uuid":"def-456","parentUuid":"abc-123","timestamp":"2025-01-01T00:00:01Z","message":{"role":"assistant","content":[{"type":"thinking","thinking":"用户需要一个排序函数..."},{"type":"text","text":"好的，这是一个快速排序实现："},{"type":"tool_use","name":"Write","id":"tool-1","input":{"file_path":"sort.py","content":"..."}}],"model":"claude-sonnet-4-20250514","usage":{"input_tokens":1234,"output_tokens":567}}}
```

**支持的内容块：**

| 类型 | 说明 | 渲染方式 |
|------|------|----------|
| `text` | 文本消息 | 普通文本，保留换行 |
| `thinking` | 思维链推理过程 | 紫色折叠面板 |
| `tool_use` | 工具调用（含名称和参数） | 蓝色卡片，参数 JSON 可折叠 |
| `tool_result` | 工具返回结果 | 绿色/红色状态卡片 |
| `code` | 代码块 | 深色背景等宽字体 |

**解析特性：**

- **消息去重**：Claude Code 会为同一条助手消息发出多次增量更新（相同 UUID）。解析器使用 Map 以 UUID 为键去重，保留最新版本。
- **格式兼容**：自动跳过 `file-history-snapshot`、`summary` 等非消息行。
- **标题提取**：从首条用户消息中提取文本内容作为会话标题，自动清理系统标签和前缀。

### OpenAI

兼容 OpenAI Chat Completions API 格式的日志。

**多消息格式（单行包含完整对话）：**

```jsonl
{"messages":[{"role":"user","content":"Hello"},{"role":"assistant","content":"Hi!"}],"model":"gpt-4","usage":{"prompt_tokens":10,"completion_tokens":20}}
```

**单消息格式（每行一条消息）：**

```jsonl
{"role":"user","content":"Hello"}
{"role":"assistant","content":"Hi!","model":"gpt-4"}
```

**支持的特性：**
- `tool_calls` 数组（函数调用）
- `tool` 角色消息（工具返回）
- Token 映射：`prompt_tokens` → 输入，`completion_tokens` → 输出

## 架构

### 数据流

```
┌─────────────┐     ┌──────────┐     ┌────────┐     ┌──────────────┐     ┌───────────┐     ┌────────────┐
│ JSONL 文件   │ ──▶ │ 格式检测  │ ──▶ │ 解析器  │ ──▶ │ 统一数据模型  │ ──▶ │ Zustand   │ ──▶ │ React 组件  │
│ 或 API 响应  │     │ 前30行采样 │     │ CC/OAI │     │ Conversation │     │ Store     │     │ 三大视图    │
└─────────────┘     └──────────┘     └────────┘     └──────────────┘     └───────────┘     └────────────┘
```

### 格式检测策略

解析器通过检查前 30 行数据的 JSON 结构来判断格式：

| 特征 | 判定 |
|------|------|
| `type` + (`uuid` \| `parentUuid` \| `sessionId`) | Claude Code |
| `type` ∈ `{file-history-snapshot, summary, user, assistant, system}` | Claude Code |
| `messages` 数组 | OpenAI |
| 顶层 `role` 字段 | OpenAI |
| 以上均不匹配 | 尝试 Claude Code 解析器作为兜底 |

### 本地文件访问

纯前端浏览器无法直接读取文件系统。本项目通过 Vite 的 `configureServer` 插件在开发模式下注入两个 API 端点：

| 端点 | 说明 |
|------|------|
| `GET /api/sessions` | 扫描 `~/.claude/projects/`，返回按项目分组的会话列表。优先读取 `sessions-index.json` 元数据，无索引时扫描 JSONL 文件并提取标题。 |
| `GET /api/session-content?path=<path>` | 读取指定 JSONL 文件的完整内容。安全限制：仅允许 `~/.claude/` 下的路径。 |

> **注意：** 这两个 API 仅在 `npm run dev` 开发模式下可用。生产构建（`npm run build`）不包含这些端点，此时只能通过手动上传使用。

### 统一数据模型

无论输入格式是什么，解析器都会将数据转化为统一的 `Conversation` 结构：

```typescript
interface Conversation {
  format: 'claude-code' | 'openai'
  sessionId: string
  messages: Message[]         // 去重、排序后的消息列表
  toolCalls: ToolCall[]       // 所有工具调用（含输入和结果）
  tokenUsage: TokenUsage      // 汇总的 Token 用量
  metadata: {
    timeRange: [string, string]  // 起止时间
    models: string[]             // 使用的模型列表
  }
}
```

这意味着所有视图组件都只依赖统一模型，不关心原始格式的差异。添加新格式的支持只需要编写一个新的解析器。

## 项目结构

```
jsonl-viewer/
├── index.html                           # HTML 入口
├── vite.config.ts                       # Vite 配置 + 本地会话 API 插件
├── tsconfig.json                        # TypeScript 严格模式配置
├── tailwind.config.js                   # Tailwind CSS 配置
├── package.json
│
└── src/
    ├── main.tsx                         # React 应用入口
    ├── App.tsx                          # 根布局（Header + Sidebar + Content）
    ├── index.css                        # Tailwind 指令
    │
    ├── types/                           # 类型定义
    │   ├── index.ts                     # 统一数据模型（Conversation, Message, ToolCall...）
    │   ├── api.ts                       # API 响应类型（SessionItem, ProjectGroup）
    │   ├── claude-code.ts               # Claude Code 原始行类型
    │   └── openai.ts                    # OpenAI 原始行类型
    │
    ├── parsers/                         # 解析层
    │   ├── index.ts                     # 统一入口：格式检测 → 路由 → 解析
    │   ├── auto-detect.ts               # 格式自动检测（前30行采样）
    │   ├── claude-code-parser.ts        # Claude Code 解析器（含去重和排序）
    │   ├── openai-parser.ts             # OpenAI 解析器
    │   └── utils.ts                     # tryParseJSON, generateId
    │
    ├── store/
    │   └── index.ts                     # Zustand 全局状态
    │
    └── components/
        ├── Sidebar.tsx                  # 左侧会话列表（自动加载 + 项目分组）
        ├── FileUpload.tsx               # 文件上传按钮
        ├── TabBar.tsx                   # 标签栏（对话 / 分析 / 工具追踪）
        │
        ├── conversation/                # 对话视图
        │   ├── ConversationView.tsx     # 搜索栏 + 消息列表
        │   ├── MessageBubble.tsx        # 消息气泡（用户/助手/系统）
        │   ├── ContentBlockRenderer.tsx # 内容块渲染（text/thinking/tool_use/tool_result）
        │   └── CollapsibleSection.tsx   # 通用折叠面板
        │
        ├── analytics/                   # 分析视图
        │   ├── AnalyticsDashboard.tsx   # 统计卡片 + 4 张 Recharts 图表
        │   └── StatCard.tsx             # 可复用统计卡片
        │
        └── tools/                       # 工具追踪视图
            ├── ToolTraceView.tsx        # 时间线 + 筛选器
            └── ToolTimelineItem.tsx     # 单条工具调用展示
```

## 技术栈

| 层面 | 技术 | 用途 |
|------|------|------|
| UI 框架 | React 18 + TypeScript 5.8 (strict) | 组件化界面，类型安全 |
| 构建工具 | Vite 6 | 毫秒级热更新，开发服务器 API 插件 |
| 样式 | Tailwind CSS 3 | 原子化 CSS，快速迭代 |
| 状态管理 | Zustand 5 | 轻量级全局状态，无样板代码 |
| 图表 | Recharts 2 | 声明式 React 图表（Bar, Line, Pie） |
| 图标 | Lucide React | 轻量 SVG 图标库 |
| 日期 | date-fns 3 | 日期格式化，中文本地化（zhCN） |

## 开发指南

### 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器，含本地会话 API |
| `npm run build` | TypeScript 类型检查 + Vite 生产构建 |
| `npm run check` | 仅运行 TypeScript 类型检查 |
| `npm run lint` | ESLint 代码检查 |
| `npm run preview` | 预览生产构建产物 |

### 添加新的 JSONL 格式

1. 在 `src/types/` 下定义原始行的类型
2. 在 `src/parsers/` 下编写解析器，实现 `(lines: string[]) => ParseResult` 接口
3. 在 `src/parsers/auto-detect.ts` 中添加格式识别规则
4. 在 `src/parsers/index.ts` 中注册新解析器的路由

所有视图组件无需修改——它们只依赖统一的 `Conversation` 数据模型。

### 自定义样式

项目使用 Tailwind CSS 的 utility-first 方式。所有颜色、间距、圆角等样式直接写在组件的 `className` 中。如需全局调整，修改 `tailwind.config.js`。

## 常见问题

<details>
<summary><strong>左侧边栏为空，没有会话列表？</strong></summary>

确保你的机器上安装了 [Claude Code](https://docs.anthropic.com/en/docs/claude-code/overview) 并且使用过至少一次。会话日志存储在 `~/.claude/projects/` 目录下。如果该目录不存在或为空，侧边栏不会显示任何会话——你可以通过右上角的上传按钮手动加载文件。
</details>

<details>
<summary><strong>上传文件后显示「无法识别的 JSONL 格式」？</strong></summary>

当前仅支持 Claude Code 和 OpenAI Chat Completions 两种格式。检查你的文件是否为有效的 JSONL（每行一个 JSON 对象），以及内容是否符合上述格式要求。其他 LLM 提供商的日志格式暂不支持，但你可以按照「添加新的 JSONL 格式」部分的指引扩展支持。
</details>

<details>
<summary><strong>生产构建后无法自动加载会话？</strong></summary>

这是预期行为。自动加载功能依赖 Vite 开发服务器的 API 插件（`/api/sessions`），在 `npm run build` 生产构建中不可用。生产环境下请使用手动上传功能。
</details>

<details>
<summary><strong>大文件加载缓慢？</strong></summary>

当前解析器一次性读取整个文件内容。对于超过 10MB 的 JSONL 文件，可能会有明显的加载延迟。这是一个已知的优化方向——未来可以引入流式解析（streaming parser）来改善大文件体验。
</details>

## Roadmap

- [ ] 流式解析：支持大文件的渐进式加载
- [ ] 对话导出：将可视化结果导出为 HTML / Markdown
- [ ] 更多格式：支持 Google Gemini、Deepseek 等格式
- [ ] 对话对比：并排对比两个会话的差异
- [ ] 深色模式

## Contributing

欢迎贡献代码、报告 Bug 或提出功能建议。

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feature/your-feature`
3. 提交更改：`git commit -m "feat: add your feature"`
4. 推送分支：`git push origin feature/your-feature`
5. 创建 Pull Request

请确保提交前通过 `npm run check` 类型检查。

## License

[MIT](LICENSE)
