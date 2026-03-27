# 构建 Android APK

## 使用 GitHub Actions 自动构建（推荐）

本项目已配置 GitHub Actions 工作流，可以自动构建 Android APK 文件。

### 触发构建

构建会在以下情况自动触发：
1. 推送到 `main` 或 `master` 分支时
2. 向 `main` 或 `master` 分支提交 Pull Request 时
3. 手动触发（见下方说明）

### 手动触发构建

1. 打开 GitHub 仓库页面
2. 点击 "Actions" 标签
3. 选择 "Build Android APK" 工作流
4. 点击 "Run workflow" 按钮
5. 选择分支，然后点击 "Run workflow"

### 下载 APK

构建完成后，可以通过以下方式下载 APK：

#### 方式1：从 Artifacts 下载
1. 打开 GitHub 仓库页面
2. 点击 "Actions" 标签
3. 选择最新的构建记录
4. 在页面底部找到 "Artifacts" 部分
5. 点击 "app-debug" 下载 APK 文件

#### 方式2：从 Releases 下载
每次推送到主分支时，会自动创建一个 Release：
1. 打开 GitHub 仓库页面
2. 点击 "Releases" 标签
3. 选择最新的 Release
4. 下载 APK 文件

## 本地构建（需要解决环境问题）

如果在本地构建遇到问题，请确保已安装：

1. **Node.js** (版本 18 或更高)
2. **Java JDK** (版本 17)
3. **Android SDK**
4. **Windows Universal C Runtime**
   - 下载地址：https://aka.ms/vs/17/release/vc_redist.x64.exe

### 本地构建步骤

```bash
# 安装依赖
npm install

# 同步 Capacitor
npx cap sync

# 构建 APK
npx cap build android
```

构建完成后，APK 文件位于：
`android/app/build/outputs/apk/debug/app-debug.apk`

## 常见问题

### 问题1：AAPT2 Daemon startup failed
**原因**：Windows Universal C Runtime 未安装  
**解决**：安装 Visual C++ Redistributable

### 问题2：Gradle 构建失败
**解决**：
```bash
cd android
./gradlew clean
npx cap sync
npx cap build android
```

### 问题3：Java 版本不匹配
**解决**：确保使用 Java 17，并在 `gradle.properties` 中设置：
```properties
org.gradle.java.home=C:\\Path\\To\\Java\\17
```