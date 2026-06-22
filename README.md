# 牛小福 · 校园 AI 学习伙伴系统

> 第九届全国青少年人工智能创新挑战赛 · AI 智能体设计开发专项赛参赛作品

---

## 项目简介

牛小福是一个专为初中生设计的 AI 学习伙伴，以校园 RPG 游戏为载体，让学生在闯关探索中与 AI 自然对话、获得个性化学习陪伴。

系统由三层构成：

- **前端**：React + Tailwind CSS 构建的校园地图 RPG，学生可在地图上漫游，进入不同场景（数学角、语文角、生命课堂等）与对应老师/牛小福对话。
- **后端**：Python FastAPI 服务，接收对话请求，维护用户档案与多轮会话记忆，调用 DeepSeek 大模型生成回复。
- **工作流**：基于 Dify 平台的多节点工作流（见 `workflows/niuxiaofu_main_workflow.yml`），实现意图识别 → 档案查询 → 情感判断 → 知识辅导 → 危机守护等多分支决策。

---

## 系统架构

```
用户（浏览器）
    │  HTTP / Coze Webhook
    ▼
前端 React App（校园地图 RPG）
    │  POST /webhook  { user_id, content }
    ▼
FastAPI 后端（main.py）
    ├─ 用户档案加载 / 更新（memory.py）
    │       data/users/<user_id>.json
    ├─ 会话历史恢复（最近 10 轮）
    │       data/sessions/<user_id>.json
    ├─ 档案字段抽取（DeepSeek）
    └─ 主对话生成（DeepSeek deepseek-chat）
```

---

## 核心功能

| 功能 | 说明 |
|------|------|
| 多轮对话记忆 | 最近 10 轮对话随请求传递，重启后从磁盘恢复 |
| 用户档案 | 自动从对话中提取姓名、年级、强弱科目等写入 JSON |
| 跨次对话摘要 | 超过 10 轮后旧对话压缩为摘要注入 system prompt |
| 情感优先模式 | 检测到学生情绪异常时，自动切换为情感陪伴优先 |
| 危机守护模式 | 检测危险信号时立即切换为守护模式 |
| 工作流决策 | Dify 工作流包含 10 个以上节点，含多个大模型判断节点 |

---

## 本地运行

### 后端

```bash
# 安装依赖
pip install -r requirements.txt

# 设置 API Key
export DEEPSEEK_API_KEY=你的密钥

# 启动服务
uvicorn main:app --host 0.0.0.0 --port 8000
```

### 前端

```bash
cd frontend
npm install
npm run dev
```

---

## 在线体验

- 后端 API：https://niuxiaofu-production.up.railway.app
- 前端（校园地图）：部署于 Vercel / Railway Static

---

## 目录结构

```
niuxiaofu-competition/
├── main.py                  # FastAPI 后端主入口
├── memory.py                # 用户档案与会话持久化
├── requirements.txt         # Python 依赖
├── Procfile                 # Railway 部署入口
├── workflows/
│   └── niuxiaofu_main_workflow.yml  # Dify 工作流定义
└── frontend/
    ├── src/                 # React 源码
    ├── public/              # 静态资源（地图、角色、背景音乐）
    └── index.html
```

---

## 技术栈

- 大模型：DeepSeek Chat（deepseek-chat）
- 工作流平台：Dify
- 后端：Python 3.11 / FastAPI / httpx
- 前端：React 18 / Vite / Tailwind CSS
- 部署：Railway（后端）

---

## 参赛信息

- 赛事：第九届全国青少年人工智能创新挑战赛 · AI 智能体设计开发专项赛
- 组别：初中组
