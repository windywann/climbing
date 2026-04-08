# 攀岩运动记录项目 - 推荐 MCP 服务器清单

**项目名称**：攀岩版 Strava  
**技术栈**：iOS/watchOS + SwiftUI + HealthKit  
**更新时间**：2026年3月4日

---

## 🎯 核心 MCP 服务器（必备）

### 1. **SQLite MCP** - 本地数据存储 ⭐⭐⭐⭐⭐
- **用途**：存储攀岩记录、线路数据、用户设置
- **官方链接**：`modelcontextprotocol/servers` (已归档但可用)
- **为什么需要**：
  - iOS/watchOS 应用首选 SQLite 本地存储
  - 支持离线使用（岩馆通常在地下室，网络差）
  - HealthKit 数据也需要本地缓存
- **集成方式**：
  ```bash
  npx @modelcontextprotocol/create-server sqlite \
    --db-path ~/climbing-data.db
  ```
- **核心功能**：
  - Schema 设计：`routes`（线路）, `sessions`（训练记录）, `gyms`（岩馆）
  - CRUD 操作：记录、查询、统计
  - BI 分析：进步曲线、完成率

---

### 2. **Memory MCP** - 知识图谱式用户偏好记忆 ⭐⭐⭐⭐⭐
- **用途**：记住用户的攀岩偏好、训练目标、常去岩馆
- **官方链接**：`modelcontextprotocol/servers` - Memory
- **为什么需要**：
  - 用户说"我想挑战更难的线路"，AI 需要知道当前水平
  - 记住"我不喜欢动态线路"，优化线路推荐
  - 长期跟踪训练目标（如"3个月内完成V6"）
- **应用场景**：
  - 个性化训练计划生成
  - 线路推荐算法
  - 用户画像构建

---

### 3. **Google Maps Platform / Baidu Map MCP** - 岩馆定位 ⭐⭐⭐⭐
- **用途**：岩馆地图集成、自动识别当前位置
- **官方链接**：
  - 国际：`Google Maps Platform Code Assist`
  - 国内：`Baidu Map` MCP
- **为什么需要**：
  - 自动识别用户当前所在岩馆
  - 关联线路记录到具体岩馆
  - 查找附近的攀岩场所
- **关键功能**：
  - Geocoding（地址转坐标）
  - Place Details（岩馆信息）
  - 自动签到

---

### 4. **Notion / Obsidian MCP** - 训练日志与笔记 ⭐⭐⭐⭐
- **用途**：攀岩笔记、技术总结、训练心得
- **官方链接**：
  - `Notion` MCP
  - `Hillnote` (Obsidian 替代)
- **为什么需要**：
  - 记录攀岩技术动作要点
  - 写训练日记（今天为什么完成了这条线路）
  - 导出为 Markdown 分享
- **应用场景**：
  - "帮我记录今天的训练心得"
  - "总结我上个月的进步"

---

## 🚀 增强功能 MCP（提升体验）

### 5. **Weather API MCP** - 户外攀岩天气查询 ⭐⭐⭐
- **用途**：户外岩场天气预报
- **推荐**：
  - `Google Maps Platform` (含天气)
  - 自建天气 API MCP（参考官方教程）
- **为什么需要**：
  - 户外攀岩需要查看天气
  - 提醒用户"本周末适合户外攀岩"
- **应用场景**：
  - "这周末阳朔天气适合攀岩吗？"
  - 推送提醒："明天天气晴朗，适合户外"

---

### 6. **Filesystem MCP** - 照片与视频管理 ⭐⭐⭐⭐
- **用途**：管理攀岩照片、视频录制
- **官方链接**：`modelcontextprotocol/servers` - Filesystem
- **为什么需要**：
  - 拍摄线路照片（标注关键动作点）
  - 视频分析（慢动作回放）
  - 文件命名、分类、搜索
- **关键功能**：
  - 安全文件操作
  - 权限控制
  - 批量管理

---

### 7. **Sequential Thinking MCP** - AI 训练计划生成 ⭐⭐⭐⭐⭐
- **用途**：分解复杂训练目标，生成系统化计划
- **官方链接**：`modelcontextprotocol/servers` - Sequential Thinking
- **为什么需要**：
  - 用户目标："我想3个月内完成V6"
  - AI 分解：阶段1（指力训练）→ 阶段2（技术提升）→ 阶段3（实战）
- **应用场景**：
  - 个性化训练计划
  - 目标拆解与追踪
  - 进步评估

---

### 8. **Playwright / Puppeteer MCP** - 岩馆数据抓取 ⭐⭐⭐
- **用途**：抓取岩馆官网的线路数据
- **官方链接**：
  - `Playwright` MCP
  - `Browserbase` (云端浏览器)
- **为什么需要**：
  - 很多岩馆有自己的线路数据库（如 MoonBoard）
  - 自动同步线路更新
  - 众包线路信息
- **应用场景**：
  - "帮我更新XXX岩馆的最新线路"
  - 自动检测新线路

---

## 🌟 社交与分享 MCP

### 9. **Instagram / X (Twitter) MCP** - 社交分享 ⭐⭐⭐
- **用途**：一键分享攀岩成就到社交媒体
- **推荐**：
  - 自建分享模块（利用 iOS Share Extension）
  - 或集成社交 API
- **为什么需要**：
  - "我完成了人生第一个V5！"自动生成精美卡片
  - 社交验证 → 增加用户粘性
- **应用场景**：
  - 完成里程碑自动分享
  - 生成成就海报

---

### 10. **GitHub / GitLab MCP** - 开源社区贡献 ⭐⭐
- **用途**：开源攀岩线路数据库
- **官方链接**：
  - `GitHub` Official MCP
  - `GitLab` Official MCP
- **为什么需要**：
  - 众包线路数据（用户上传线路信息）
  - 开源线路评分系统
  - 社区协作
- **应用场景**：
  - 提交线路数据到 GitHub
  - 下载社区线路数据

---

## 💡 AI 增强 MCP

### 11. **Anthropic Claude / OpenAI MCP** - AI 对话与分析 ⭐⭐⭐⭐⭐
- **用途**：
  - 语音记录线路（"V4 红色线路 完攀"）
  - 训练建议生成
  - 技术动作分析
- **为什么需要**：
  - Apple Watch 语音输入需要 NLP 解析
  - "我应该练什么？"需要 AI 推荐
- **应用场景**：
  - 语音转文本记录
  - 智能问答
  - 训练计划生成

---

### 12. **Vision API MCP** - 照片智能标注 ⭐⭐⭐
- **用途**：
  - 识别线路颜色、岩点
  - 检测攀爬姿态
  - OCR 识别线路难度标签
- **推荐**：
  - Apple Vision Framework（本地）
  - 或集成云端 Vision API
- **应用场景**：
  - 拍照自动识别线路难度
  - 姿态分析（重心是否过低）

---

## 📊 数据分析 MCP

### 13. **Analytics MCP (Amplitude / Mixpanel)** - 用户行为分析 ⭐⭐⭐
- **用途**：
  - 追踪用户使用习惯
  - 功能 A/B 测试
  - 留存率分析
- **官方链接**：
  - `Amplitude` MCP
  - `Mixpanel` MCP
- **为什么需要**：
  - 了解哪些功能最受欢迎
  - 优化产品体验
  - 提升留存率

---

### 14. **HealthKit MCP** - 健康数据集成 ⭐⭐⭐⭐⭐
- **用途**：
  - 心率监测
  - 卡路里消耗
  - 训练负荷
  - 恢复建议
- **注意**：
  - HealthKit 需要原生 iOS 集成，MCP 仅作为数据查询辅助
- **应用场景**：
  - 实时心率显示
  - 训练强度评估
  - 防止过度训练

---

## 🛠️ 开发辅助 MCP

### 15. **SwiftLint / Xcode MCP** - 代码质量检查 ⭐⭐⭐
- **用途**：
  - SwiftUI 代码规范检查
  - 自动生成单元测试
- **推荐**：
  - 自建 Swift 开发辅助 MCP
- **应用场景**：
  - "检查我的代码是否符合 Apple HIG"
  - "生成这个 View 的单元测试"

---

### 16. **App Store Connect MCP** - 发布管理 ⭐⭐⭐
- **用途**：
  - 自动上传截图
  - 管理 TestFlight
  - 查看下载数据
- **官方链接**：
  - `punkpeye/awesome-mcp-servers` 中提到
- **应用场景**：
  - "上传新版本到 TestFlight"
  - "查看今天的下载量"

---

## 📦 推荐安装优先级

### 🔴 P0 - 立即安装（MVP 必需）
1. **SQLite MCP** - 本地数据存储
2. **Memory MCP** - 用户偏好记忆
3. **Filesystem MCP** - 照片管理
4. **Sequential Thinking MCP** - 训练计划

### 🟡 P1 - 第二版（提升体验）
5. **Google Maps / Baidu Map MCP** - 岩馆定位
6. **Weather API MCP** - 天气查询
7. **Notion MCP** - 训练笔记
8. **Playwright MCP** - 岩馆数据抓取

### 🟢 P2 - 第三版（长期运营）
9. **社交分享 MCP**
10. **Analytics MCP**
11. **GitHub MCP**（开源社区）
12. **Vision API MCP**（姿态分析）

---

## 🚀 快速开始

### 安装 MCP 服务器

```bash
# 1. SQLite - 本地数据库
npx @modelcontextprotocol/create-server sqlite

# 2. Memory - 知识图谱记忆
npx @modelcontextprotocol/create-server memory

# 3. Filesystem - 文件管理
npx @modelcontextprotocol/create-server filesystem

# 4. Sequential Thinking - 训练计划
npx @modelcontextprotocol/create-server sequential-thinking
```

### 配置 Claude Desktop（测试用）

编辑 `~/Library/Application Support/Claude/claude_desktop_config.json`：

```json
{
  "mcpServers": {
    "sqlite": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sqlite", "--db-path", "/path/to/climbing.db"]
    },
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    },
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/yourname/ClimbingApp/Photos"]
    }
  }
}
```

---

## 💡 自定义 MCP 建议

对于攀岩特定需求，建议自建以下 MCP：

### 1. **Climbing Routes MCP**
- 管理攀岩线路数据库
- 难度评级系统
- 线路推荐算法

### 2. **Training Analytics MCP**
- 进步曲线计算
- 训练负荷分析
- 伤病预警

### 3. **Gym Integration MCP**
- 对接岩馆 API（如 MoonBoard, Kilter Board）
- 自动同步线路数据
- 签到打卡

---

## 📚 参考资源

- **MCP 官方文档**：https://modelcontextprotocol.io/
- **MCP 服务器列表**：https://github.com/modelcontextprotocol/servers
- **Awesome MCP Servers**：https://mcpservers.org/
- **MCP Builder Skill**：已安装在 `~/.agents/skills/mcp-builder`

---

## 🎯 下一步行动

1. ✅ 安装 P0 优先级的 4 个 MCP 服务器
2. ✅ 测试 SQLite 数据存储（设计 schema）
3. ✅ 集成 Memory MCP 到训练计划功能
4. ✅ 使用 `mcp-builder` skill 开发自定义 Climbing Routes MCP

---

**更新人**：AI 产品助手  
**项目状态**：调研阶段 → MVP 开发准备中  
**预计开发周期**：8 周（参考调研报告）
