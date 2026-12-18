# 来源与变更说明

Luma Music 0.2.0 于 2026-06-15 改编自 [qier222/YesPlayMusic](https://github.com/qier222/YesPlayMusic)。本仓库保留了运行和构建这一改编版本所需的源代码、静态资源及授权文本。

## 上游版本

- [主分支 1950209](https://github.com/qier222/YesPlayMusic/tree/1950209b677bb7b62827172585980b0f7115779d) 使用 Flutter。新版采用其中的图标、Archivo 字体与主题参数，将 `lib/shell.dart`、`lib/theme.dart` 及 `lib/pages` 下的首页、音乐库、封面流、专辑、歌单、播放与歌词布局逻辑移植到 Vue、CSS 和 Web Audio。封面流使用上游设计尺寸、透视、角度、纵深和拖动距离。适用许可见 [LICENSE](LICENSE)。
- [1.x 分支 992b23d](https://github.com/qier222/YesPlayMusic/tree/992b23dfafdf17cfb64b23c97c060ef58d79e44f) 使用 Vue 2 和 Electron。沿用并改写 ArtistsInLine、ButtonIcon、ButtonTwoTone、Cover、CoverRow、ContextMenu、Toast、TrackListItem、artist、dailyTracks 等组件的模板或样式，适配 Vue 3、路由、数据结构及当前播放器。原 MIT 许可与署名保留在 [LICENSE-YesPlayMusic-1.x](LICENSE-YesPlayMusic-1.x)，Copyright © 2020–2023 qier222。

## 本版改动

- 使用 Luma Music 品牌、演示曲库、自制器乐试听片段和为原型生成的配图，替换上游音乐服务、登录与插件依赖。原版在线评论区域在这里提供本地听歌笔记。
- 使用 IndexedDB 存储用户导入的音频副本。增加同名歌词关联、个人歌单、收藏和播放记录，使用 Web Audio 实现均衡器和操作提示音。
- 提供浏览器单文件构建和 Windows x64 Electron 便携构建。桌面与离线视图共用同一套源代码。
- Archivo 字体使用 [SIL Open Font License 1.1](src/assets/fonts/OFL.txt)。其他前端依赖的授权声明见 [THIRD_PARTY.txt](THIRD_PARTY.txt)。应用内可从「设置 → 关于 → 开源许可」查看。
