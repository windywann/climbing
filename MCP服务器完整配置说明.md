# 攀岩项目 MCP 服务器完整配置说明

**更新时间**：2026年3月5日  
**项目路径**：`/Users/wann/Documents/climbing`

---

## 📋 已安装的 MCP 服务器概览

本项目现已配置 **6个** MCP 服务器，涵盖数据存储、文件管理、知识记忆、训练计划、线路管理和训练分析等核心功能。

| # | MCP 服务器 | 类型 | 用途 | 状态 |
|---|-----------|------|------|------|
| 1 | **SQLite** | 官方 | 本地数据库存储（线路、训练记录） | ✅ 已安装 |
| 2 | **Filesystem** | 官方 | 照片和文档文件管理 | ✅ 已安装 |
| 3 | **Memory** | 官方 | 知识图谱式用户偏好记忆 | ✅ 已安装 |
| 4 | **Sequential Thinking** | 官方 | AI 训练计划生成（分步推理） | ✅ 已安装 |
| 5 | **Climbing Routes** | 自研 | 攀岩线路管理、难度转换、推荐 | ✅ 已开发 |
| 6 | **Training Analytics** | 自研 | 训练分析、进步曲线、伤病预警 | ✅ 已开发 |

---

## 🚀 快速开始

### 1. 复制配置文件到 Claude Desktop

```bash
# 备份原配置（如果存在）
cp ~/Library/Application\ Support/Claude/claude_desktop_config.json ~/Library/Application\ Support/Claude/claude_desktop_config.json.backup

# 复制新配置
cp ~/Documents/climbing/claude_desktop_config.json ~/Library/Application\ Support/Claude/claude_desktop_config.json

# 重启 Claude Desktop
```

### 2. 验证 MCP 连接

打开 Claude Desktop 后：
- 点击左下角 **🔨 工具图标**
- 应该看到 6 个已连接的 MCP 服务器
- 每个服务器的工具列表应正常显示

---

## 📦 各 MCP 服务器详细说明

### 1️⃣ SQLite MCP ⭐⭐⭐⭐⭐

**功能**：本地数据库存储，用于持久化攀岩记录、训练数据、岩馆信息。

**配置**：
```json
{
  "command": "uvx",
  "args": ["mcp-server-sqlite", "--db-path", "/Users/wann/Documents/climbing/Data/climbing.db"]
}
```

**使用示例**：
```sql
-- 创建线路记录表
CREATE TABLE routes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  gym TEXT,
  grade TEXT NOT NULL,
  route_type TEXT,
  status TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 插入记录
INSERT INTO routes (date, gym, grade, route_type, status, notes)
VALUES ('2026-03-05', '磐石岩馆', 'V4', 'boulder', 'redpoint', '红色线路，需要动态跳跃');

-- 统计查询
SELECT grade, COUNT(*) as count 
FROM routes 
WHERE date >= '2026-03-01' 
GROUP BY grade 
ORDER BY grade;
```

**对话示例**：
- "帮我创建攀岩数据库的表结构"
- "记录今天在磐石岩馆完成的V4线路"
- "查询我这个月完成了多少条V5及以上的线路"
- "导出我的所有训练记录为JSON格式"

---

### 2️⃣ Filesystem MCP ⭐⭐⭐⭐

**功能**：管理照片和文档，支持读取、写入、搜索文件。

**配置**：
```json
{
  "command": "npx",
  "args": [
    "-y",
    "@modelcontextprotocol/server-filesystem",
    "/Users/wann/Documents/climbing/Photos",
    "/Users/wann/Documents/climbing/Docs"
  ]
}
```

**访问权限**：
- ✅ 可读写：`/Users/wann/Documents/climbing/Photos`
- ✅ 可读写：`/Users/wann/Documents/climbing/Docs`

**使用示例**：
- "保存这张线路照片到 Photos 目录，命名为 V5_蓝色_2026-03-05.jpg"
- "列出 Photos 目录下所有2026年3月的照片"
- "创建今天的训练日志 Markdown 文件"
- "读取上周的训练笔记"

---

### 3️⃣ Memory MCP ⭐⭐⭐⭐⭐

**功能**：知识图谱式记忆系统，记住用户的攀岩偏好、目标、常去岩馆等。

**配置**：
```json
{
  "command": "npx",
  "args": ["-y", "@modelcontextprotocol/server-memory"]
}
```

**使用场景**：
1. **记住偏好**：
   - "记住我不喜欢crimpy线路，更喜欢大岩点和动态线路"
   - "我的常去岩馆是磐石和岩行"

2. **记住目标**：
   - "我的3个月目标是完成V6"
   - "我每周训练3次"

3. **智能推荐**：
   - "根据我的偏好推荐今天练什么"（AI会查询Memory）
   - "我适合哪些岩馆的线路？"

**对话示例**：
- "记住我的目标是3个月内完成V6"
- "我最常去哪个岩馆？"（Memory会返回之前记录的信息）
- "根据我的偏好推荐线路"

---

### 4️⃣ Sequential Thinking MCP ⭐⭐⭐⭐⭐

**功能**：AI分步推理工具，用于生成系统化的训练计划。

**配置**：
```json
{
  "command": "npx",
  "args": ["-y", "@modelcontextprotocol/server-sequential-thinking"]
}
```

**使用场景**：
- **复杂目标拆解**：
  - 用户："我想3个月内从V4进步到V6"
  - AI使用Sequential Thinking分解为：
    1. 第1阶段（4周）：巩固V4，冲V4+
    2. 第2阶段（4周）：突破V5
    3. 第3阶段（4周）：尝试V6

- **训练计划生成**：
  - "制定一个8周的指力训练计划"
  - "我如何克服动态线路的恐惧？"

**对话示例**：
- "帮我制定从V3到V5的训练路径"
- "分析我应该如何提升指力"
- "拆解完成第一个户外5.12a的步骤"

---

### 5️⃣ Climbing Routes MCP（自研）⭐⭐⭐⭐⭐

**功能**：攀岩线路专业工具，包含难度转换、线路推荐、进步分析。

**配置**：
```json
{
  "command": "node",
  "args": ["/Users/wann/Documents/climbing/mcp-servers/climbing-routes/dist/index.js"]
}
```

**可用工具**：

#### 1. `convert_climbing_grade`
**功能**：在不同难度系统间转换（V-Scale ↔ Font ↔ YDS ↔ French Sport）

**示例**：
```json
{
  "grade": "V4",
  "from_system": "V-Scale",
  "to_system": "Font"
}
```
返回："V4 = 6b (Font)"

#### 2. `recommend_climbing_routes`
**功能**：根据当前水平和目标推荐训练线路

**示例**：
```json
{
  "current_level": "V4",
  "route_type": "boulder",
  "goal": "progress"
}
```
返回建议：
- 巩固V4：至少完成5+条
- 开始尝试V5
- 保持V3的训练量
- 针对性训练（指力、技术）

#### 3. `analyze_climbing_progress`
**功能**：分析完成的线路，生成进步报告

**示例**：
```json
{
  "completed_grades": ["V3", "V4", "V4", "V5", "V4"],
  "time_period_days": 30
}
```
返回：
- 最高等级：V5
- 平均等级：V4
- 难度分布图
- 下一步建议

#### 4. `classify_climbing_route`
**功能**：分类线路特征，提供训练建议

**示例**：
```json
{
  "grade": "V5",
  "characteristics": {
    "crimpy": true,
    "overhang": true,
    "dynamic": false
  }
}
```
返回：
- 需要指力训练（Hangboard）
- 需要核心力量
- 训练建议和预计尝试次数

**对话示例**：
- "V4相当于Font系统的多少级？"
- "我现在V4水平，想进步到V5，该练什么难度？"
- "分析我这个月完成的线路：['V3', 'V4', 'V4', 'V5']"
- "这条V6线路是crimpy和overhang，我该怎么训练？"

---

### 6️⃣ Training Analytics MCP（自研）⭐⭐⭐⭐⭐

**功能**：训练数据分析，进步曲线计算，训练负荷评估，伤病风险预警。

**配置**：
```json
{
  "command": "node",
  "args": ["/Users/wann/Documents/climbing/mcp-servers/training-analytics/dist/index.js"]
}
```

**可用工具**：

#### 1. `calculate_progress_curve`
**功能**：分析训练记录，生成进步曲线和趋势分析

**输入示例**：
```json
{
  "sessions": [
    {
      "date": "2026-03-01",
      "duration_minutes": 120,
      "routes_completed": 15,
      "max_grade": "V4",
      "average_grade": "V3",
      "rest_quality": 4,
      "perceived_exertion": 7
    },
    // ... 更多session
  ],
  "analysis_window_days": 90
}
```

**返回**：
- 进步曲线图数据
- 最高/平均/起始等级
- 训练量统计
- 趋势分析（进步中/平台期/下降）
- 优化建议

#### 2. `assess_training_load`
**功能**：评估训练负荷，防止过度训练

**输入示例**：
```json
{
  "sessions": [/* 最近28天的训练 */],
  "athlete_experience": "intermediate"
}
```

**返回**：
- Acute:Chronic Workload Ratio (ACR)
- 训练状态：optimal / overtraining / undertraining
- 恢复质量评估
- 具体建议

#### 3. `predict_injury_risk`
**功能**：基于训练模式预测伤病风险

**输入示例**：
```json
{
  "sessions": [/* 最近sessions */],
  "age": 32,
  "injury_history": ["手指腱鞘炎"]
}
```

**返回**：
- 伤病风险评分（0-100）
- 风险等级：low / moderate / high / very_high
- 具体风险因素
- 预防措施
- 立即行动建议

#### 4. `generate_training_plan`
**功能**：生成周期化训练计划

**输入示例**：
```json
{
  "current_max_grade": "V4",
  "goal_grade": "V6",
  "weeks_available": 12,
  "sessions_per_week": 3,
  "weaknesses": ["finger strength", "core"]
}
```

**返回**：
- 分阶段训练计划：
  - Base Building（基础期）
  - Strength Development（力量期）
  - Power & Intensity（强化期）
  - Peaking（巅峰期）
  - Deload（恢复期）
- 每阶段具体训练内容
- 成功指标

**对话示例**：
- "分析我最近3个月的训练数据，生成进步曲线"
- "评估我当前的训练负荷是否合理"
- "我最近感觉手指疼，帮我评估伤病风险"
- "制定一个12周从V4到V6的训练计划"

---

## 🔧 高级配置

### 自定义数据库Schema

```sql
-- sessions 表（训练记录）
CREATE TABLE sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  gym TEXT,
  duration_minutes INTEGER,
  routes_completed INTEGER,
  max_grade TEXT,
  average_grade TEXT,
  rest_quality INTEGER, -- 1-5
  perceived_exertion INTEGER, -- 1-10
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- gyms 表（岩馆信息）
CREATE TABLE gyms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  address TEXT,
  latitude REAL,
  longitude REAL,
  favorite BOOLEAN DEFAULT 0,
  notes TEXT
);

-- goals 表（训练目标）
CREATE TABLE goals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target_grade TEXT NOT NULL,
  deadline TEXT,
  status TEXT DEFAULT 'active', -- active/achieved/abandoned
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  achieved_at DATETIME
);
```

### 文件组织结构建议

```
climbing/
├── Photos/
│   ├── 2026-03/
│   │   ├── V4_红色_磐石_2026-03-05.jpg
│   │   └── V5_蓝色_岩行_2026-03-10.jpg
│   └── 2026-04/
├── Docs/
│   ├── training-logs/
│   │   ├── 2026-03-W1.md
│   │   └── 2026-03-W2.md
│   ├── technique-notes/
│   │   ├── heel-hook-tips.md
│   │   └── dynamic-moves.md
│   └── goals/
│       └── 2026-Q1-goals.md
└── Data/
    └── climbing.db
```

---

## 🎯 常见使用场景完整示例

### 场景1：记录一次完整的训练

**步骤1：使用 SQLite 记录session**
```
"记录今天的训练：
- 日期：2026-03-05
- 岩馆：磐石岩馆
- 时长：120分钟
- 完成线路：18条
- 最高难度：V5
- 平均难度：V4
- 休息质量：4/5
- RPE：7/10"
```

**步骤2：使用 Filesystem 保存照片**
```
"把这张V5线路的照片保存到 Photos/2026-03/ 目录"
```

**步骤3：使用 Climbing Routes 分析**
```
"分析我今天完成的线路：['V3', 'V4', 'V4', 'V5', 'V4', 'V3']"
```

---

### 场景2：制定3个月训练计划

**步骤1：设定目标**
```
"我现在最高完成V4，想3个月后完成V6，每周训练3次"
```

**步骤2：使用 Sequential Thinking 分解**
```
AI会调用sequential-thinking工具，分步推理：
1. 评估当前水平
2. 分解目标（V4→V5→V6）
3. 计算所需时间
4. 制定阶段计划
```

**步骤3：使用 Training Analytics 生成详细计划**
```
AI会调用generate_training_plan工具，返回：
- 第1-4周：Base Building
- 第5-8周：Strength Phase
- 第9-11周：Power Phase
- 第12周：Peaking
```

**步骤4：使用 Memory 记住目标**
```
"记住我的目标是3个月内完成V6"
```

---

### 场景3：防止过度训练

**每周检查**：
```
"评估我最近7天的训练负荷"
```

AI会调用 `assess_training_load`，返回：
- ACR = 1.35（略高）
- 建议：本周减少1次训练，增加休息

**伤病预警**：
```
"我最近手指有点疼，帮我评估伤病风险"
```

AI会调用 `predict_injury_risk`，分析：
- 风险评分：65/100（高风险）
- 风险因素：训练负荷突增、休息不足
- 建议：休息3-5天，冰敷，避免crimpy线路

---

## 🛠️ 故障排查

### 问题1：MCP服务器连接失败

**检查步骤**：
```bash
# 1. 检查配置文件路径
cat ~/Library/Application\ Support/Claude/claude_desktop_config.json

# 2. 验证Node.js可执行文件
node ~/Documents/climbing/mcp-servers/climbing-routes/dist/index.js

# 3. 查看Claude Desktop日志
tail -f ~/Library/Logs/Claude/mcp*.log
```

### 问题2：SQLite数据库权限问题

```bash
# 确保数据库目录可写
chmod -R 755 ~/Documents/climbing/Data/

# 手动创建数据库
sqlite3 ~/Documents/climbing/Data/climbing.db "SELECT 1;"
```

### 问题3：自研MCP未编译

```bash
# 重新编译
cd ~/Documents/climbing/mcp-servers/climbing-routes
npm run build

cd ~/Documents/climbing/mcp-servers/training-analytics
npm run build
```

---

## 📚 参考资源

- **MCP 官方文档**：https://modelcontextprotocol.io/
- **SQLite MCP**：https://github.com/modelcontextprotocol/servers
- **MCP Builder Skill**：~/.agents/skills/mcp-builder
- **项目 README**：`/Users/wann/Documents/climbing/README.md`
- **推荐清单**：`/Users/wann/Documents/climbing/攀岩项目_MCP服务器推荐清单.md`

---

## 📊 下一步建议

### 立即可做：
1. ✅ **测试所有MCP工具**：
   - "帮我测试SQLite连接"
   - "列出Photos目录的文件"
   - "V5等于Font多少级？"

2. ✅ **创建数据库Schema**：
   - "帮我创建routes、sessions、gyms三个表"

3. ✅ **记录第一次训练**：
   - "记录今天的训练数据"

### 未来扩展：
4. ⏳ **集成地图服务**（P1优先级）：
   - 百度地图MCP（国内岩馆定位）
   - 或 Google Maps MCP（户外岩场）

5. ⏳ **开发HealthKit Bridge MCP**（P2优先级）：
   - 读取Apple Watch心率数据
   - 集成到训练分析中

6. ⏳ **社交分享功能**（P2优先级）：
   - 生成成就卡片
   - 一键分享到社交媒体

---

**配置完成时间**：2026年3月5日 11:18  
**总计MCP数量**：6个  
**自研MCP**：2个（Climbing Routes, Training Analytics）  
**项目状态**：✅ MCP配置完成，可开始数据记录和分析
