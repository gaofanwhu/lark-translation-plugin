# Lark 翻译插件

一个基于 OpenAI 的 Lark 聊天应用，将中文文本翻译成口语化、地道的英文。

**无需后端服务！直接调用 OpenAI API，部署灵活方便。**

## 功能特性

✨ **主要功能**
- 📝 输入中文，即时获得口语化英文翻译
- 🔄 支持从 Lark "+" 菜单快速启动
- 💬 翻译结果可以直接发送到 Lark 聊天
- 📋 一键复制翻译结果
- 🎯 集成 OpenAI GPT-3.5 提供高质量翻译
- ⚡ 纯前端应用，无需后端服务器
- 🔒 API Key 本地存储，安全可控

## 项目结构

```
lark-translation-plugin/
├── public/                 # 纯前端文件
│   ├── index.html         # 主页面
│   ├── css/
│   │   └── style.css      # 样式文件
│   └── js/
│       └── main.js        # 前端逻辑（直接调用 OpenAI API）
├── package.json           # 开发依赖配置
├── .env.example           # 环境变量模板（可选）
└── README.md              # 项目说明
```

## 快速开始

### 1. 安装依赖（仅用于本地开发）

```bash
cd /Users/bytedance/lark-translation-plugin
npm install
```

### 2. 获取 OpenAI API Key

1. 访问 [OpenAI Platform](https://platform.openai.com)
2. 登录你的账户
3. 进入 [API Keys 页面](https://platform.openai.com/account/api-keys)
4. 创建一个新的 API Key（以 `sk-` 开头）

### 3. 本地测试

启动本地开发服务器：

```bash
npm run dev
```

浏览器访问 `http://localhost:3000`

在应用中点击 **⚙️ 设置 API Key**，输入你的 OpenAI API Key，然后即可使用翻译功能。

### 4. 部署

#### 方案 A：部署到 Vercel（推荐，最简单）

1. 将项目推送到 GitHub
2. 在 [Vercel](https://vercel.com) 中导入项目
3. 选择 `public` 文件夹作为根目录
4. 部署完成！

#### 方案 B：部署到其他静态托管

- **GitHub Pages**：将 `public` 文件夹部署到 GitHub Pages
- **Netlify**：拖拽 `public` 文件夹到 Netlify
- **自建服务器**：任何 Web 服务器（Apache、Nginx 等）都可以托管 `public` 文件夹
- **阿里云 OSS**：上传 `public` 文件夹到 OSS
- **腾讯云 COS**：上传 `public` 文件夹到 COS

## 配置 Lark 插件

### 1. 在 Lark 开发者控制台配置 Web App

1. 访问 [Lark 开发者控制台](https://open.feishu.cn/app)
2. 创建一个新应用或选择现有应用
3. 进入 **Web App** 功能页面
4. 配置以下信息：
   - **应用首页**：`https://your-domain.com`（替换为你的实际域名）
   - **应用重定向地址**：`https://your-domain.com/callback`（可选）

### 2. 启用 "+" 菜单快捷方式

1. 在 Web App 功能页面中找到 **"+" 菜单快捷方式** 选项
2. 点击启用
3. 配置 AppLink：
   - **PC 访问方式**：`https://applink.feishu.com/client/web_app/open?appId=YOUR_APP_ID&mode=sidebar`
   - **移动端访问方式**：根据需求选择适当的模式

### 3. 发布应用

1. 完成所有配置后，点击 **保存**
2. 在 **版本管理** 中创建新版本
3. 提交版本审核或直接发布

## 使用说明

### 使用流程

1. **在 Lark 中打开插件**
   - 在聊天中点击 "+" 按钮
   - 选择"翻译助手"应用

2. **首次设置 API Key**
   - 点击应用顶部的 **⚙️ 设置 API Key**
   - 输入你的 OpenAI API Key（以 `sk-` 开头）
   - 点击保存
   - API Key 将被保存在本地浏览器存储中，不会上传任何服务器

3. **输入中文文本**
   - 在文本框中输入要翻译的中文
   - 最多支持 2000 个字符

4. **点击翻译**
   - 点击"翻译"按钮
   - 等待 OpenAI 返回结果（通常 1-3 秒）

5. **查看和分享结果**
   - 查看英文翻译结果
   - 点击"复制"复制到剪贴板
   - 在 Lark 中打开时：点击"发送到 Lark"发送消息卡片到当前聊天

### 修改已保存的 API Key

1. 点击 **⚙️ 设置 API Key**
2. 修改输入框中的 API Key
3. 点击保存

### 清空本地 API Key

1. 点击 **⚙️ 设置 API Key**
2. 点击"清空"按钮
3. API Key 将被从本地浏览器存储中删除

## 安全说明

✅ **安全特性**

- 🔒 **本地存储**：API Key 仅存储在你的浏览器本地存储中，不会上传到任何服务器
- 🌐 **直接调用**：应用直接与 OpenAI API 通信，无中间服务器
- 🔐 **无账户系统**：无需登录，完全匿名使用
- 📝 **开源透明**：所有代码开源，你可以查看和审计代码

⚠️ **安全建议**

1. **定期更换 API Key**
   - 如果 API Key 意外泄露，立即在 OpenAI 控制台删除并创建新的
   - 建议每 3-6 个月更换一次

2. **监控 API 使用**
   - 定期检查 OpenAI 账户的使用情况和费用
   - 设置月度花费限制以防意外

3. **仅在信任的网络使用**
   - 避免在公开 WiFi 上使用此应用
   - 确保浏览器已更新最新安全补丁

4. **谨慎分享**
   - 不要与他人分享你的 API Key
   - 不要在公开场合暴露 API Key

## 常见问题

### Q: API Key 会被保存到哪里？

A: API Key 保存在你的**浏览器本地存储（LocalStorage）**中。不会：
- 发送到任何第三方服务器
- 保存到云端
- 被任何网站跟踪

只会被保存在你本地电脑的浏览器里。

### Q: 翻译失败，提示 "API 错误"

A: 常见原因和解决方案：
1. **检查 API Key 是否正确**
   - 确保 API Key 以 `sk-` 开头
   - 检查是否有多余的空格
   
2. **检查 OpenAI 账户状态**
   - 确保账户有足够的额度
   - 检查是否超出了月度使用限制
   
3. **检查网络连接**
   - 尝试刷新页面
   - 检查是否需要科学上网访问 OpenAI API

4. **查看具体错误信息**
   - 打开浏览器开发者工具（F12）
   - 查看 Console 选项卡中的错误日志

### Q: 支持哪些语言的翻译？

A: 理论上支持任何语言的翻译，因为使用的是 GPT-3.5。你可以修改 `public/js/main.js` 中的系统提示词来实现其他翻译需求。

### Q: 翻译速度慢吗？

A: 翻译速度取决于：
- **网络连接质量**：会直接影响 API 响应时间
- **OpenAI API 负载**：高峰期可能需要 2-3 秒
- **文本长度**：文本越长，处理时间越长

通常 1-2 秒内可以得到结果。

### Q: 可以离线使用吗？

A: 不行，因为需要调用 OpenAI API，必须有网络连接。

### Q: 无法连接到 Lark SDK

A: 这是正常的。只有在以下情况下 Lark SDK 才会工作：
- 应用在 Lark 的内置浏览器中打开
- 或者在 Lark 开发者工具中测试

在普通浏览器中访问时，翻译功能仍然正常，只是无法发送消息到 Lark。

### Q: 发送到 Lark 失败

A: 解决方案：
1. 确保应用是从 Lark "+" 菜单打开的
2. 检查浏览器控制台是否有错误信息
3. 确保 Lark App ID 配置正确（虽然不是必需的）

## 技术栈

- **前端**：HTML5、CSS3、Vanilla JavaScript
- **API**：OpenAI GPT-3.5-turbo、Lark SDK
- **存储**：浏览器 LocalStorage
- **部署**：静态文件托管（任何服务器都可以）

## 许可证

MIT

## 更新日志

### v1.0.0 (2024)
- ✅ 初始版本发布
- ✅ 纯前端架构，无需后端
- ✅ 支持中文到英文翻译
- ✅ 支持 Lark "+" 菜单集成
- ✅ 支持发送翻译结果到聊天
- ✅ 本地 API Key 存储
