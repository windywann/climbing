# 攀岩运动记录项目

**项目路径**: `/Users/wann/Documents/climbing`  
**创建时间**: 2026年3月4日  
**项目目标**: 开发一款专为攀岩爱好者设计的 iOS/watchOS 运动记录应用

---

## 📁 项目结构

```
/Users/wann/Documents/climbing/
├── README.md                              # 项目说明（本文件）
├── 攀岩运动记录产品调研报告.md              # 用户需求调研
├── 攀岩项目_MCP服务器推荐清单.md            # MCP 技术选型
├── MCP安装说明.md                          # MCP 配置指南
├── claude_desktop_config.json             # MCP 配置文件
├── Data/                                  # 数据库目录
│   └── climbing.db                        # SQLite 数据库
├── Photos/                                # 攀岩照片存储
├── Docs/                                  # 项目文档
└── (未来添加)
    ├── ios-app/                           # iOS 应用代码
    ├── watchos-app/                       # watchOS 应用代码
    └── designs/                           # 设计稿
```

---

## 🎯 项目定位

**「攀岩版 Strava」**
- 专注于攀岩运动的记录与社交平台
- Apple 生态深度集成（iOS + watchOS + HealthKit）
- AI 驱动的个性化训练助手

---

## 📊 核心功能（MVP）

### P0 - 必须有
- ✅ Apple Watch 端快速记录（语音+预设模板）
- ✅ 基础线路数据（难度、类型、完成状态、日期）
- ✅ iPhone 端历史记录浏览
- ✅ 简单的统计图表（完成数量、难度分布）
- ✅ HealthKit 集成（心率、卡路里）
- ✅ 本地数据存储 + iCloud 同步

### P1 - 第二版
- 进步可视化（难度提升曲线）
- 岩馆地图集成
- 拍照记录线路
- 伙伴功能（社交）
- 线路评分系统

### P2 - 第三版
- AI 训练计划
- 视频分析
- 挑战系统
- 装备管理
- 户外线路导航

---

## 🛠️ 技术栈

### 前端
- **iOS**: SwiftUI + UIKit
- **watchOS**: SwiftUI + WatchConnectivity
- **数据存储**: SQLite + iCloud
- **健康数据**: HealthKit

### 已安装的 Skills
- ✅ product-designer - 产品设计
- ✅ behavioral-product-design - 行为设计
- ✅ product-marketing-context - 营销策略
- ✅ ios-design-guidelines - iOS HIG
- ✅ watchos-design-guidelines - watchOS HIG
- ✅ swiftui-expert-skill - SwiftUI 开发
- ✅ swiftui-performance-audit - 性能优化
- ✅ swiftui-ui-patterns - UI 模式
- ✅ swiftui-view-refactor - 视图重构

### MCP 服务器（已配置）
- ✅ SQLite MCP - 本地数据库
- ✅ Filesystem MCP - 文件管理
- ✅ Memory MCP - 知识图谱记忆

---

## 📝 开发计划

### Week 1-2：用户调研
- [ ] 招募 8 名用户进行深度访谈
- [ ] 设计并发布问卷调查
- [ ] 实地观察 3 家岩馆

### Week 3-4：需求分析
- [ ] 整理调研数据，输出用户画像
- [ ] 确定 MVP 功能清单
- [ ] 绘制高保真原型

### Week 5-6：技术预研
- [ ] watchOS 独立 App 开发可行性验证
- [ ] HealthKit 数据采集测试
- [ ] 语音识别准确率测试

### Week 7-8：原型测试
- [ ] 开发可交互原型
- [ ] 找 5 名用户进行可用性测试
- [ ] 迭代设计

---

## 🎨 设计原则

1. **极致易用** - 3秒记录，零门槛使用
2. **价值可见** - 每次打开都能看到进步
3. **社交激励** - 让用户愿意分享成就
4. **持续创新** - 避免被大厂抄袭

---

## 📚 参考文档

- **产品调研**: `攀岩运动记录产品调研报告.md`
- **技术选型**: `攀岩项目_MCP服务器推荐清单.md`
- **MCP 配置**: `MCP安装说明.md`
- **Apple HIG**: 
  - iOS: https://developer.apple.com/design/human-interface-guidelines/ios
  - watchOS: https://developer.apple.com/design/human-interface-guidelines/watchos

---

## 🚀 快速开始

### 配置 MCP 服务器

```bash
# 1. 复制配置到 Claude Desktop
cp claude_desktop_config.json ~/Library/Application\ Support/Claude/

# 2. 安装 uv（SQLite MCP 需要）
curl -LsSf https://astral.sh/uv/install.sh | sh

# 3. 重启 Claude Desktop
```

### 创建数据库 Schema

```sql
-- 在 Claude Desktop 中执行：
"帮我创建攀岩数据库，包含以下表：
- routes（线路记录）
- sessions（训练记录）
- gyms（岩馆信息）"
```

---

## 📧 联系方式

**项目负责人**: wann  
**邮箱**: (待添加)  
**GitHub**: (待添加)

---

## 📄 License

MIT License

---

**最后更新**: 2026年3月4日 23:06
