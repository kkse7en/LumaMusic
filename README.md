# Luma Music

一个面向 Windows 的聚合音乐播放器前端原型。使用 Vue 3、Vite 和 Electron，浏览器也能运行。

![Luma Music 浅色首页](docs/home.png)

[查看深色界面](docs/dark.png)

## 体验

- **Windows x64**　解压完整便携包，保留同目录的 DLL 和 resources，运行 `LumaMusic.exe`。构建未签名，Windows 可能显示未知发布者提示。
- **单文件版**　下载 `LumaMusic.html`，用 Edge 或 Chrome 打开。图片和试听音频均已内嵌。
- **音乐库**　在「本地音乐」中导入音频文件，再通过歌曲菜单加入歌单。导入时会尝试把文件副本存到当前应用的 IndexedDB，移除副本不会删除原文件。可播放的格式取决于运行环境的解码支持。
- **播放器**　点击封面可展开播放详情。支持拖动进度、切歌、随机和循环播放、静音、喜欢、播放队列与最近播放。使用空格播放或暂停，Ctrl + K 搜索，Ctrl + 左右方向键切歌。

音源名称、歌曲信息、播放量和榜单为演示数据。切换在线音源会筛选内置曲目，不登录平台或请求线上曲库。默认内置九段为原型合成的器乐试听曲。私人 FM 随机排列试听曲，每日推荐根据日期轮换曲序。收藏、歌单、历史和偏好保存在本机。网页版和桌面版的数据彼此独立，浏览器清理站点数据会移除本地记录。

## 开发与测试

推荐 Node.js 24 LTS 和 npm。首次安装、下载 Electron 及测试浏览器需要联网。

```sh
npm ci
npm run dev
```

| 命令 | 用途 |
| --- | --- |
| `npm start` | 构建并启动桌面窗口 |
| `npm run build` | 在 dist 目录生成静态站点 |
| `npm run offline` | 在 offline 目录生成单文件 index.html |
| `npm run package:win` | 在 release 目录生成 Windows x64 便携目录 |
| `npx playwright install chromium` | 安装测试浏览器，已有 Chromium 时也可以设置环境变量 CHROMIUM_PATH |
| `npm test` | 构建后运行浏览器端到端测试，使用本机 4199 端口 |

建议使用支持 HTTP Range 的静态服务器以便跳转音频进度，例如构建后运行 `npx vite preview`。

## 代码结构

- `src/catalog.js` 定义演示歌曲、歌单和音源。接入真实音源时可在这里替换数据入口。
- `src/player.js` 管理音频、队列、喜欢、持久化和本地文件。
- `src/App.vue` 管理视图导航、搜索、音源筛选与歌单编辑。播放器、封面和歌曲行分别在 PlayerBar、Cards、Art、Rows 组件中。
- `desktop/main.cjs` 创建沙箱化桌面窗口，仅加载本地构建文件。
- `tests/player.spec.js` 覆盖播放进度、切换页面、队列、音源过滤、歌单与本地导入。

## 设计参考

交互布局参考 [YesPlayMusic](https://github.com/qier222/YesPlayMusic) 的 Flutter 主分支和 1.x 版。本项目独立实现，未引入其源代码、图标或音频。主视觉与九宫格封面为生成式插画，黑胶通过 CSS 绘制，界面图标使用 Lucide。
