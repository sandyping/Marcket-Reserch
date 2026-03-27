# APK 构建经验记录

## 日期
2026-03-28

## 环境信息
- Node.js: v24.13.1
- Java: OpenJDK 25.0.2
- 操作系统: Windows

## 构建步骤

### 1. 准备工作
- 创建 `docs` 文件夹用于存放项目文档
- 将现有的 `BUILD_APK.md` 和 `PERMISSION_RULES.md` 移动到 `docs` 文件夹

### 2. 清理构建缓存
```bash
cd android
.\gradlew clean
```

### 3. 安装依赖
```bash
npm install
```

### 4. 同步 Capacitor
```bash
npx cap sync
```

### 5. 解决 Java 版本问题（关键步骤）

**问题**：构建失败，报错 "无效的源发行版：21"

**原因**：
- Capacitor 8.x 插件默认使用 Java 21
- 项目配置需要 Java 17

**解决方案**：

#### 5.1 修改 `android/app/build.gradle`
在 `android` 块中添加：
```gradle
compileOptions {
    sourceCompatibility JavaVersion.VERSION_17
    targetCompatibility JavaVersion.VERSION_17
}
```

#### 5.2 修改 `android/build.gradle`
在 `allprojects` 块中添加：
```gradle
tasks.withType(JavaCompile) {
    sourceCompatibility = '17'
    targetCompatibility = '17'
}
```

#### 5.3 修改 `android/app/capacitor.build.gradle`
将 Java 版本从 21 改为 17：
```gradle
android {
  compileOptions {
      sourceCompatibility JavaVersion.VERSION_17
      targetCompatibility JavaVersion.VERSION_17
  }
}
```

#### 5.4 修改 `node_modules/@capacitor/browser/android/build.gradle`
将 Java 版本从 21 改为 17：
```gradle
compileOptions {
    sourceCompatibility JavaVersion.VERSION_17
    targetCompatibility JavaVersion.VERSION_17
}
```

### 6. 构建 APK
```bash
cd android
.\gradlew assembleDebug
```

## 构建结果
- **状态**: 成功
- **APK 位置**: `android/app/build/outputs/apk/debug/app-debug.apk`
- **版本**: 1.0.58 (versionCode: 10058)

## 注意事项
1. `capacitor.build.gradle` 文件标注为 "DO NOT EDIT"，但为了解决 Java 版本问题必须修改
2. `node_modules` 中的文件修改会在重新安装依赖时被覆盖，需要重新修改
3. 建议后续在项目配置中固定 Java 版本为 17
4. 可以考虑使用 `gradle.properties` 文件设置 `org.gradle.java.home` 指向 Java 17

## 快速构建命令（后续使用）
```bash
# 清理并构建
cd android
.\gradlew clean
.\gradlew assembleDebug
```

---

## 版本构建与自动推送规则

### GitHub Actions 自动构建配置

本项目已配置 GitHub Actions 工作流（`.github/workflows/build-apk.yml`），实现自动构建和发布 APK。

### 触发条件

自动构建会在以下情况触发：

1. **推送到主分支**
   - 分支：`main` 或 `master`
   - 操作：推送任意代码到这些分支
   - 结果：自动构建并创建 Release

2. **Pull Request**
   - 目标分支：`main` 或 `master`
   - 操作：创建或更新 PR
   - 结果：自动构建（不创建 Release）

3. **手动触发**
   - 位置：GitHub 仓库 → Actions → Build Android APK
   - 操作：点击 "Run workflow" 按钮
   - 结果：手动触发构建

### 自动发布流程

**仅当推送到 `main` 或 `master` 分支时**，会执行以下步骤：

1. **构建 APK**
   - 使用 Node.js 18
   - 使用 JDK 17
   - 构建 Debug 版本 APK

2. **上传 Artifact**
   - 名称：`app-debug`
   - 保留时间：7 天
   - 可从 Actions 页面下载

3. **创建 Release**
   - Tag 名称：`v${{ github.run_number }}`（例如：v1, v2, v3...）
   - Release 名称：`Release v${{ github.run_number }}`
   - 包含文件：`app-debug.apk`
   - 状态：正式发布（非草稿、非预发布）

### 版本号管理

**应用版本号**（在 `android/app/build.gradle` 中）：
- `versionCode`: 10058（内部版本号，递增）
- `versionName`: "1.0.58"（显示给用户的版本号）

**GitHub Release 版本号**：
- 使用 GitHub Actions 的运行次数（`github.run_number`）
- 格式：`v1`, `v2`, `v3`...
- 每次推送到主分支都会递增

### 如何发布新版本

#### 方法 1：推送代码（推荐）

1. 更新代码或版本号
2. 提交更改
3. 推送到 `main` 或 `master` 分支
4. GitHub Actions 会自动：
   - 构建 APK
   - 上传 Artifact
   - 创建 Release

#### 方法 2：手动触发

1. 打开 GitHub 仓库页面
2. 点击 "Actions" 标签
3. 选择 "Build Android APK" 工作流
4. 点击 "Run workflow" 按钮
5. 选择分支，然后点击 "Run workflow"

### 下载 APK 的方式

#### 方式 1：从 Releases 下载（推荐）
1. 打开 GitHub 仓库页面
2. 点击 "Releases" 标签
3. 选择最新的 Release
4. 下载 `app-debug.apk`

#### 方式 2：从 Artifacts 下载
1. 打开 GitHub 仓库页面
2. 点击 "Actions" 标签
3. 选择最新的构建记录
4. 在页面底部找到 "Artifacts" 部分
5. 点击 "app-debug" 下载 APK 文件（保留 7 天）

### 注意事项

1. **Java 版本**：GitHub Actions 使用 JDK 17，与本地构建一致
2. **Release 命名**：使用运行次数作为版本号，简单但不反映应用版本
3. **Artifact 保留**：Artifacts 仅保留 7 天，需要长期保存请从 Releases 下载
4. **本地修改**：本地对 `node_modules` 或 `capacitor.build.gradle` 的修改不会影响 GitHub Actions 构建（GitHub Actions 会重新安装依赖）

### 建议改进

如需更完善的版本管理，可以考虑：
1. 将应用版本号与 GitHub Release 版本号同步
2. 添加 Release Notes 自动生成
3. 支持构建 Release 版本（签名 APK）
4. 添加版本号验证步骤

---

## 移动端服务启动问题

### 问题描述

启动 Python HTTP 服务器后，浏览器访问显示 **"Directory listing for /"**（目录列表），而不是移动端页面。

**现象**：
- 显示项目根目录的文件列表
- 包含 `.github/`, `.vscode/`, `android/`, `docs/` 等文件夹
- 没有正确显示移动端应用界面

### 原因分析

移动端应用的 HTML/CSS/JS 文件存放在 `www/` 文件夹中，但 `package.json` 中的启动脚本直接从项目根目录启动服务器，导致访问的是根目录而不是 `www` 目录。

**项目结构**：
```
market-research/
├── www/                    # ← 移动端文件在这里
│   ├── index.html
│   ├── mobile.html
│   ├── mobile.css
│   ├── mobile.js
│   └── ...
├── android/                # Android 项目
├── docs/                   # 文档
├── package.json
└── ...
```

### 解决方案

#### 方法 1：修改启动命令（推荐）

修改 `package.json` 中的 `start` 脚本，先进入 `www` 目录再启动服务器：

```json
{
  "scripts": {
    "start": "cd www && python -m http.server 8889"
  }
}
```

#### 方法 2：手动启动

```bash
cd www
python -m http.server 8889
```

### 验证方法

1. 启动服务后访问 `http://localhost:8889`
2. 应该显示移动端应用界面，而不是目录列表
3. 或者直接访问 `http://localhost:8889/mobile.html`

### 注意事项

1. **端口固定**：使用 8889 端口，避免与其他服务冲突
2. **工作目录**：必须在 `www` 目录下启动服务器
3. **Capacitor 同步**：运行 `npx cap sync` 时会将 `www` 文件夹内容复制到 Android 项目中

### 快速启动命令

```bash
# 方法 1：使用 npm
npm start

# 方法 2：手动启动
cd www && python -m http.server 8889

# 方法 3：完整路径
cd c:\Users\yonyo\Documents\trae_projects\market-research\www
python -m http.server 8889
```

---

## 移动端登录失败问题

### 问题描述

移动端页面打开后，尝试登录时提示 **"登录失败，请检查网络连接"**。

**现象**：
- 页面能正常显示
- 输入用户名密码后点击登录
- 提示网络连接错误
- 无法完成登录

### 原因分析

**根本原因**：启动的是 Python HTTP 服务器，但登录功能需要后端 API 服务支持。

**详细分析**：
1. **错误的服务**：使用了 `python -m http.server` 启动静态文件服务器
2. **缺少后端 API**：登录需要调用 `/api/auth/login` 接口
3. **API 地址错误**：`mobile.js` 中配置的 `API_URL` 是外网地址 `https://1a156672.r40.cpolar.top/api`，无法访问

**项目架构**：
```
market-research/
├── www/                    # 前端文件
│   ├── mobile.html         # 移动端页面
│   ├── mobile.js           # 前端逻辑（调用API）
│   └── ...
├── server.js               # ← Node.js后端服务（提供API）
├── market_research.db      # SQLite数据库
└── ...
```

### 解决方案

#### 步骤 1：修改 API 地址

将 `www/mobile.js` 中的 `API_URL` 从外网地址改为本地地址：

```javascript
// 修改前
const API_URL = 'https://1a156672.r40.cpolar.top/api';

// 修改后
const API_URL = 'http://localhost:8889/api';
```

#### 步骤 2：启动 Node.js 后端服务

停止 Python HTTP 服务器，启动 Node.js 后端服务：

```bash
# 停止 Python 服务器（Ctrl+C 或关闭终端）

# 启动 Node.js 后端服务
cd c:\Users\yonyo\Documents\trae_projects\market-research
node server.js
```

#### 步骤 3：验证服务启动

成功启动后会显示：
```
服务器运行在 http://localhost:8889
应用访问地址: http://localhost:8889
网络访问地址: http://192.168.1.7:8889
成功连接到SQLite数据库
...
```

### 服务对比

| 服务类型 | 命令 | 功能 | 适用场景 |
|---------|------|------|---------|
| **Python HTTP** | `python -m http.server 8889` | 仅提供静态文件 | 纯前端展示 |
| **Node.js 后端** | `node server.js` | 静态文件 + API + 数据库 | 完整应用（推荐） |

### 正确的启动流程

```bash
# 1. 进入项目目录
cd c:\Users\yonyo\Documents\trae_projects\market-research

# 2. 启动 Node.js 后端服务（包含前端静态文件和API）
node server.js

# 3. 访问应用
# 浏览器打开: http://localhost:8889/mobile.html
```

### 注意事项

1. **端口冲突**：确保 8889 端口未被其他程序占用
2. **数据库**：Node.js 服务会自动创建/连接 `market_research.db`
3. **首次使用**：需要注册账号，没有默认账号
4. **API 地址**：如果部署到外网，需要相应修改 `API_URL`

### 常见问题

**Q: 为什么不用 Python 服务器？**
A: Python HTTP 服务器仅提供静态文件，无法处理登录、数据存储等后端逻辑。

**Q: 如何切换回外网 API？**
A: 修改 `www/mobile.js` 中的 `API_URL` 为外网地址即可。

**Q: 移动端如何访问电脑上的服务？**
A: 使用电脑的内网 IP 地址，如 `http://192.168.1.7:8889/mobile.html`（具体 IP 请查看 Node.js 启动日志）。

---

## 移动端加载项目失败问题

### 问题描述

登录成功后，移动端提示 **"加载项目失败"**。

**现象**：
- 登录功能正常
- 进入主界面后显示 "加载项目失败"
- 无法显示项目列表

### 原因分析

**根本原因**：数据库缺少 `groups` 和 `group_members` 表，但获取项目的 API 使用了这些表进行关联查询。

**详细分析**：
1. **`createTables()` 函数缺失**：`server.js` 中的 `createTables()` 函数没有创建群组相关的表
2. **SQL 查询使用未创建的表**：`/api/projects` 接口的 SQL 使用了 `groups` 和 `group_members` 表
3. **查询失败**：由于表不存在，数据库查询报错，导致返回 500 错误

**问题代码位置**：
```javascript
// server.js 第 314-323 行
const sql = `
    SELECT DISTINCT p.* FROM projects p
    LEFT JOIN group_members gm ON p.creator = (SELECT adminId FROM groups WHERE id = gm.groupId)
    WHERE p.creator = ? 
       OR (gm.userId = ? AND p.creator IN (
           SELECT g.adminId FROM groups g 
           INNER JOIN group_members gm2 ON g.id = gm2.groupId 
           WHERE gm2.userId = ?
       ))
`;
```

### 解决方案

在 `server.js` 的 `createTables()` 函数中添加 `groups` 和 `group_members` 表的创建代码：

```javascript
// 在 createTables() 函数末尾添加

// 创建群组表
db.run(`
    CREATE TABLE IF NOT EXISTS groups (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        adminId TEXT NOT NULL,
        description TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    )
`, (err) => {
    if (err) {
        console.error('创建群组表失败:', err.message);
    } else {
        console.log('群组表创建成功');
    }
});

// 创建群组成员表
db.run(`
    CREATE TABLE IF NOT EXISTS group_members (
        id TEXT PRIMARY KEY,
        groupId TEXT NOT NULL,
        userId TEXT NOT NULL,
        joinedAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (groupId) REFERENCES groups(id) ON DELETE CASCADE
    )
`, (err) => {
    if (err) {
        console.error('创建群组成员表失败:', err.message);
    } else {
        console.log('群组成员表创建成功');
    }
});
```

### 修复步骤

1. **停止当前服务**（Ctrl+C）

2. **修改 `server.js`**，在 `createTables()` 函数中添加群组表创建代码

3. **重启服务**：
   ```bash
   cd c:\Users\yonyo\Documents\trae_projects\market-research
   node server.js
   ```

4. **验证修复**：
   - 查看启动日志，确认显示 "群组表创建成功" 和 "群组成员表创建成功"
   - 刷新移动端页面，项目列表应该能正常加载

### 数据库表结构（完整）

修复后，数据库包含以下表：
- `projects` - 项目表
- `stores` - 门店表
- `businessDistricts` - 商圈表
- `users` - 用户表
- `groups` - 群组表（新增）
- `group_members` - 群组成员表（新增）

### 补充修复：门店和商圈表缺少字段

在修复过程中发现，`stores` 表和 `businessDistricts` 表也缺少 `creator` 字段，但 API 查询使用了这些字段。

**修复内容**：

1. **stores 表** - 添加 `creator` 字段：
```javascript
// 在门店表创建成功后添加
db.run('ALTER TABLE stores ADD COLUMN creator TEXT', (err) => {
    if (err) {
        if (err.message.includes('duplicate column name')) {
            console.log('creator字段已存在');
        } else {
            console.error('添加creator字段失败:', err.message);
        }
    } else {
        console.log('添加creator字段成功');
    }
});
```

2. **businessDistricts 表** - 添加 `creator` 字段：
```javascript
// 在商圈表创建成功后添加
db.run('ALTER TABLE businessDistricts ADD COLUMN creator TEXT', (err) => {
    if (err) {
        if (err.message.includes('duplicate column name')) {
            console.log('creator字段已存在');
        } else {
            console.error('添加creator字段失败:', err.message);
        }
    } else {
        console.log('添加creator字段成功');
    }
});
```

### 完整的数据库表结构

修复后，数据库包含以下表和字段：

| 表名 | 主要字段 |
|------|---------|
| `projects` | id, name, description, deadline, creator, settled, completed, ... |
| `stores` | id, projectId, name, province, city, creator, businessDistrictId, ... |
| `businessDistricts` | id, name, description, creator, ... |
| `users` | id, username, password, email, phone, role, ... |
| `groups` | id, name, adminId, description, createdAt, ... |
| `group_members` | id, groupId, userId, joinedAt, ... |

### 预防措施

1. **代码审查**：确保所有 SQL 查询中使用的表和字段都在 `createTables()` 中创建
2. **错误处理**：API 中增加对数据库错误的详细日志记录，便于排查问题
3. **数据库迁移**：考虑使用数据库迁移工具（如 `node-sqlite3-migrations`）管理表结构变更
4. **字段一致性**：确保 INSERT/UPDATE/SELECT 语句中使用的字段在表结构中已定义
