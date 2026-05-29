# Glow Jelly

深海中发光的 AI 水母，一只住在你浏览器里的温柔桌宠。

她会听你说话，记下你的心情，偶尔吐个泡泡告诉你 "我在思考..."。

---

### 功能

- **桌宠体验** — 水母在首页自由漂浮，点击互动，鼠标靠近会轻轻躲开
- **AI 聊天** — 基于 DeepSeek，水母记得你说过的话，察觉你的情绪变化
- **情绪日记** — 四色情绪标签，记录每天的心情，长按展开
- **全局情绪** — 水母的状态贯穿所有页面：说话时思考，低落时温柔
- **首次欢迎** — 第一次见面的逐字问候，之后不再打扰

### 技术栈

[React 19](https://react.dev) · [Vite](https://vite.dev) · [React Router v7](https://reactrouter.com) · [DeepSeek API](https://platform.deepseek.com) · [Vercel](https://vercel.com)

纯 CSS 动画，零 UI 库。玻璃拟态 + 径向渐变深海背景 + 发光滤镜。

### 项目结构

```
src/
├── api/llm.js              # API 客户端
├── context/MoodContext.jsx  # 全局情绪状态
├── components/
│   ├── Jellyfish.jsx        # 水母组件（漂浮、躲避、状态气泡）
│   ├── Layout.jsx           # 导航布局
│   └── PageTransition.jsx   # 页面过渡动画
├── pages/
│   ├── Home.jsx             # 桌宠首页 + 首次欢迎
│   ├── Chat.jsx             # AI 聊天
│   └── Diary.jsx            # 情绪日记
└── assets/jellyfish.png     # 水母图片
api/
└── chat.js                  # Vercel Serverless 代理
```

### 本地运行

```bash
git clone https://github.com/hanyang45654/jellyfish-tamago.git
cd jellyfish-tamago
npm install
```

在项目根目录创建 `.env`：

```
DEEPSEEK_API_KEY=你的API密钥
```

```bash
npm run dev
```

浏览器打开 `http://localhost:5173`。

### 部署到 Vercel

1. 将项目推送到 GitHub
2. 在 [Vercel](https://vercel.com) 导入仓库
3. 添加环境变量 `DEEPSEEK_API_KEY`
4. 部署

Vercel 自动识别 Vite 项目，`/api/chat` 作为 Serverless Function 代理 API 调用。

### 截图

<!-- 替换为你的截图 -->
![Home](screenshots/home.png)
![Chat](screenshots/chat.png)
![Diary](screenshots/diary.png)
