# MCP 服务器安装完成说明

## ✅ 已完成的配置

### 1. 安装的 MCP 服务器

我已经为攀岩项目配置了以下 **4 个核心 MCP 服务器**：

| MCP 服务器 | 用途 | 安装方式 |
|-----------|------|---------|
| **SQLite** | 本地数据库存储攀岩记录 | uvx (Python) |
| **Filesystem** | 照片和文件管理 | npx (Node.js) |
| **Memory** | 知识图谱式记忆系统 | npx (Node.js) |
| ~~Sequential Thinking~~ | ~~训练计划生成~~ | ⚠️ 需要从源码安装 |

### 2. 创建的目录结构

```
~/ClimbingApp/
├── Data/
│   └── climbing.db          # SQLite 数据库（自动创建）
└── Photos/                  # 攀岩照片存储
```

### 3. 配置文件

已创建 `claude_desktop_config.json` 配置文件，内容如下：

```json
{
  "mcpServers": {
    "sqlite": {
      "command": "uvx",
      "args": ["mcp-server-sqlite", "--db-path", "/Users/wann/ClimbingApp/Data/climbing.db"]
    },
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/wann/ClimbingApp/Photos",
        "/Users/wann/Documents/JobDirect"
      ],
      "env": {
        "DEBUG": "*"
      }
    },
    "memory": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-memory"
      ],
      "env": {
        "DEBUG": "*"
      }
    }
  }
}
```

---

## 🚀 如何使用

### 方法 1：配置 Claude Desktop（推荐）

1. **定位配置文件**：
   ```bash
   open ~/Library/Application\ Support/Claude/
   ```

2. **复制配置**：
   ```bash
   cp claude_desktop_config.json ~/Library/Application\ Support/Claude/
   ```

3. **重启 Claude Desktop**

4. **验证**：
   - 打开 Claude Desktop
   - 左下角应该会看到 MCP 图标（锤子🔨）
   - 点击可以看到 3 个已连接的服务器

### 方法 2：配置 OpenClaw（如果使用）

将配置添加到 `~/.openclaw/openclaw.json` 的 `mcpServers` 部分。

---

## 📊 MCP 服务器功能说明

### 1. SQLite MCP ⭐⭐⭐⭐⭐
**用途**：本地数据库存储

**可以做什么**：
```sql
-- 创建攀岩记录表
CREATE TABLE routes (
  id INTEGER PRIMARY KEY,
  name TEXT,
  grade TEXT,
  gym TEXT,
  completed_at DATETIME,
  status TEXT
);

-- 插入记录
INSERT INTO routes VALUES (1, 'V4 红色线路', 'V4', '磐石岩馆', '2026-03-04', '完攀');

-- 查询统计
SELECT grade, COUNT(*) FROM routes GROUP BY grade;
```

**对话示例**：
- "帮我创建一个攀岩记录数据库"
- "记录一条V4线路，今天在磐石岩馆完成"
- "查询我这个月完成了多少条线路"

---

### 2. Filesystem MCP ⭐⭐⭐⭐
**用途**：文件和照片管理

**可以做什么**：
- 保存攀岩照片到指定目录
- 读取和搜索照片
- 管理训练笔记（Markdown 文件）

**对话示例**：
- "把这张线路照片保存到 ClimbingApp/Photos，命名为 V4_红色_2026-03-04.jpg"
- "列出所有 Photos 目录下的照片"
- "创建今天的训练日志"

---

### 3. Memory MCP ⭐⭐⭐⭐⭐
**用途**：知识图谱式记忆

**可以做什么**：
- 记住你的攀岩偏好（"我不喜欢动态线路"）
- 记住训练目标（"3个月内完成V6"）
- 记住常去的岩馆

**对话示例**：
- "记住我的目标是3个月内完成V6"
- "我不喜欢手点太小的线路"
- "我最常去的岩馆是磐石和岩行"
- （以后）"根据我的偏好推荐线路"

---

## ⚠️ 注意事项

### 1. 依赖要求

- ✅ **Node.js**: v24.11.1（已安装）
- ✅ **npm**: 11.6.2（已安装）
- ⚠️ **Python + uv**: SQLite MCP 需要 Python 环境

**安装 uv（如果未安装）**：
```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

### 2. 权限问题

MCP 服务器需要访问文件系统，确保有权限：
```bash
chmod -R 755 ~/ClimbingApp
```

### 3. 测试连接

**测试 SQLite**：
```bash
uvx mcp-server-sqlite --db-path ~/ClimbingApp/Data/test.db
```

**测试 Filesystem**：
```bash
npx -y @modelcontextprotocol/server-filesystem ~/ClimbingApp/Photos
```

**测试 Memory**：
```bash
npx -y @modelcontextprotocol/server-memory
```

---

## 🎯 下一步建议

### 立即可以做的事情：

1. **设计数据库 Schema**：
   ```sql
   -- routes 表（线路记录）
   -- sessions 表（训练记录）
   -- gyms 表（岩馆信息）
   ```

2. **测试 Memory 功能**：
   - 告诉 AI 你的攀岩偏好
   - 设定训练目标

3. **组织照片目录**：
   ```
   Photos/
   ├── 2026-03/
   │   ├── V4_红色_磐石.jpg
   │   └── V5_蓝色_岩行.jpg
   ```

### 进阶功能（需要自建 MCP）：

4. **Climbing Routes MCP**：
   - 管理岩馆线路数据
   - 难度评级转换
   - 线路推荐算法

5. **Training Analytics MCP**：
   - 进步曲线计算
   - 训练负荷分析
   - 伤病预警

---

## 🐛 常见问题

### Q1: "Could not attach to MCP server"
**解决方案**：
- 检查配置文件路径是否正确
- 重启 Claude Desktop
- 查看错误日志

### Q2: SQLite MCP 启动失败
**解决方案**：
```bash
# 安装 uv
curl -LsSf https://astral.sh/uv/install.sh | sh

# 测试
uvx mcp-server-sqlite --version
```

### Q3: Filesystem 权限错误
**解决方案**：
```bash
chmod -R 755 ~/ClimbingApp
```

---

## 📚 参考资源

- **MCP 官方文档**: https://modelcontextprotocol.io/
- **SQLite MCP**: https://github.com/modelcontextprotocol/servers
- **配置示例**: 本目录下的 `claude_desktop_config.json`
- **攀岩项目 MCP 清单**: `攀岩项目_MCP服务器推荐清单.md`

---

## ✅ 完成状态

- [x] 创建数据目录
- [x] 生成配置文件
- [x] 配置 SQLite MCP
- [x] 配置 Filesystem MCP
- [x] 配置 Memory MCP
- [ ] 配置 Claude Desktop（需要手动复制配置）
- [ ] 测试 MCP 连接
- [ ] 设计数据库 Schema

**下一步**：将 `claude_desktop_config.json` 复制到 Claude Desktop 配置目录，然后重启应用。

---

**配置时间**: 2026年3月4日 22:57  
**系统**: macOS 15.6.1  
**Node.js**: v24.11.1  
**用户**: wann
