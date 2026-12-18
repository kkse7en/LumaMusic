# Luma Music 0.2.0

面向 Windows 和浏览器的聚合音乐播放器前端，基于 [YesPlayMusic](https://github.com/qier222/YesPlayMusic) 改编。使用 Vue 3、Vite、Electron 和 Web Audio。

![深色首页，含每日推荐、私人漫游、推荐歌单和分段播放器](docs/home.png)

## 开始体验

- **离线 HTML**　用近期版本的 Edge 或 Chrome 打开 `LumaMusic-0.2.0.html`。字体、图标、封面和 18 段器乐试听曲都已内嵌。
- **Windows x64**　解压整个便携包，保留 DLL 和 resources 目录，运行 `LumaMusic.exe`。此构建未签名，Windows 可能提示未知发布者。
- **本地播放**　进入「音乐库 → 本地音乐」，选择文件或整个文件夹，也可将音频和同名 LRC 一起拖入窗口。导入时会读取曲名、艺人、专辑和内嵌封面。实际可播放格式取决于浏览器解码能力。

这是前端体验版。网易云音乐、QQ 音乐和酷狗音乐入口筛选的是内置演示曲目，曲名、艺人、歌单和排行用于演示。尚未对接在线平台的登录、搜索服务、音频流或插件系统。

## 交互

| 入口 | 可体验的操作 |
| --- | --- |
| 首页、发现 | 每日推荐、私人漫游、横向翻页、按风格筛选歌单、查看排行榜、浏览专辑和艺人 |
| 搜索 | 实时搜索、分类结果、最近和热门搜索、切换演示音源 |
| 音乐库 | 点击书脊展开专辑，按标题或年份排序。点击右侧的封面流图标，通过拖拽、滚轮或左右方向键浏览 |
| 歌曲与歌单 | 右键或点击更多按钮进行插播、收藏、添加到歌单。支持创建、重命名、删除、筛选和排序 |
| 底部播放器 | 在进度条上悬停预览时间，点击或拖动跳转。悬停音量键可调节音量，也支持滚轮和静音 |
| 正在播放 | 点击左下方封面展开。导入带时间戳的 LRC 可逐行跟随或点击跳转，同一时间戳的第二行作译文。也可查看队列、相似歌曲或保存听歌笔记 |
| 设置 | 深浅主题、六种强调色、十段均衡器、六种预设、倍速、操作提示音和定时淡出暂停 |

按空格播放或暂停，按 Ctrl + K 搜索，按 Ctrl + O 导入本地音频，按 Ctrl + 左右方向键切歌，按 Esc 收起浮层。其余快捷键可在设置中查看。

| 音乐库 | 3D 封面流 |
| --- | --- |
| ![专辑陈列](docs/library.png) | ![封面流](docs/coverflow.png) |
| 正在播放 | 歌单详情 |
| ![正在播放](docs/playing.png) | ![浅色歌单详情](docs/playlist.png) |

[查看均衡器](docs/equalizer.png)

## 数据与隐私

- 收藏、歌单、历史、笔记、歌词和偏好保存在当前环境的 localStorage。导入的音频会尝试以副本形式写入 IndexedDB，移除副本不会删除设备原文件。存储空间不足或浏览器禁止写入时，部分数据只能在当前会话使用。
- 网页、桌面程序以及不同文件路径打开的离线 HTML 可能拥有各自独立的存储空间。清理浏览器站点数据会移除对应的本地记录。当前版本没有云同步。
- 0.1 版代码保留在 [7e902f9](https://github.com/kkse7en/LumaMusic/tree/7e902f9abdfae86cebece22651f7fef4c3dcfde1)。同一来源下沿用已有的收藏、歌单与本地音乐存储键。

## 开发与构建

推荐 Node.js 24 LTS 和 npm。首次安装依赖及下载 Electron 需要联网。

```sh
npm ci
npm run dev
```

| 命令 | 用途 |
| --- | --- |
| `npm start` | 构建后启动 Electron 桌面窗口 |
| `npm run build` | 生成 dist 静态站点，建议用支持 HTTP Range 的服务器托管 |
| `npm run offline` | 生成 offline/index.html，可重命名后单独分发 |
| `npm run package:win` | 生成 release/LumaMusic-win32-x64 便携目录 |
| `npx playwright install chromium` | 安装测试浏览器，也可设置环境变量 CHROMIUM_PATH 指向已有 Chromium |
| `npm test` | 构建并运行 Playwright 交互测试，使用本机 4199 端口 |
| `npm run test:offline` | 仅提供单文件 HTML，阻断其他网络请求，验证解码输出、跳转、EQ、字体、封面及本地播放 |

`src/views` 存放主要界面，`src/components` 提供播放器、封面、列表和弹窗组件。`src/catalog.js` 提供演示数据，`src/state.js` 管理跨页面状态，`src/player.js` 和 `src/sound.js` 负责播放与音频处理。`desktop/main.cjs` 是桌面入口。

## 来源与许可

Luma Music 0.2.0 作为改编版本按 [GNU GPL v3](LICENSE) 提供。上游版本、组件移植记录及第三方许可见 [NOTICE.md](NOTICE.md)。此版本由 Luma Music 项目独立维护。
