# 午夜频段

[开始游戏](https://arkturra.github.io/midnight-frequency/) · [编辑器使用说明](编辑器使用说明.md)

小鱼从深夜中继站出发，沿着千禧街口、梧桐巷和南塘里的夜路，去看一场末班车后的城市漫游。

电脑端使用 WASD 移动，鼠标转动视角，按 E 互动、V 切换视角、M 出行、H 查看指南。手机端可以拖动左侧摇杆移动，滑动画面调整视角。

## 在本机运行

使用 Node.js 22 或更新版本。在项目根目录执行 `npm run offline`，用浏览器打开生成的 `AFTERHOURS.html`。独立场景编辑器为 `AFTERHOURS-Editor.html`，使用方法见[编辑器使用说明](编辑器使用说明.md)。

场景改动保存在 `scene.json`。两种构建都会读入这个文件。直接打开源文件 `index.html` 只会得到默认布局。

## 构建公开游戏网页

```sh
npm ci --ignore-scripts
npm run build
```

`docs/` 是 GitHub Pages 的站点根目录。在项目根目录运行 `python -m http.server 8080 --bind 127.0.0.1 --directory docs`，访问 [本机网页](http://127.0.0.1:8080/) 检查效果。发布时将源码和重新生成的 `docs/` 一起提交到 `main` 分支。仓库的 Pages 设置使用 `Deploy from a branch`，选择 `main` 和 `/docs`。

- 构建时合并、压缩游戏脚本并嵌入场景。大段音乐与电视音频在播放时加载。
- 在 `github.io` 的项目网页上，浏览器从 [JSDMirror](https://github.com/jsdmirror/JSDMirror) 请求 Three.js 和游戏脚本。两份文件以 SHA-384 校验。超时、网络错误或内容不符时，页面自动回到同源脚本。两份脚本都通过校验后，音乐与电视录音也优先走镜像，加载失败或长时间缓冲时回到 Pages。首页与短音效始终由 Pages 提供，其他主机直接使用同源文件。
- 更新版本后用无痕窗口检查中继站、音乐切换和手机操作。存档和照片保存在浏览器中，在不同域名之间不会自动同步。
- 仓库包含游戏与编辑器源文件。测试资料、浏览器临时数据、托管凭据、依赖和离线导出文件不随仓库发布。

## 素材

Three.js 授权见 [MIT 许可](assets/three-LICENSE.txt)。中继站自动贩卖机录音来源见[采样说明](assets/station-drop.txt)。音乐与模型随游戏分发。

转场的中文使用 Noto Sans SC，英文和数字使用 Open Sans。网页版与离线版都内嵌两款字体的 WOFF2 子集和 [SIL 开放字体许可证](assets/passage-OFL.txt)，无需安装字体或连接外部服务。新增场景时，请检查 `assets/passage-noto-sans-sc.woff2` 是否包含新地名的全部汉字。
