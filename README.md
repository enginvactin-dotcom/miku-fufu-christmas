# 初音圣诞树 🎄

**[点这里玩 · 召唤初音雨](https://enginvactin-dotcom.github.io/miku-fufu-christmas/)**　·　[九款 Fufu 模型下载](https://github.com/enginvactin-dotcom/miku-fufu-assets)

[![一棵完全由初音布偶搭成的圣诞树](docs/cover.jpg)](https://enginvactin-dotcom.github.io/miku-fufu-christmas/)

66 只坐姿初音从雪地一直坐到星星底下。戳一下屏幕，天上还会掉下来一只。多点几次「召唤初音雨」，看看要多久才能把整棵树埋起来。

## 玩法

| 想做什么 | 怎么玩 |
| --- | --- |
| 下一场初音雨 | 点击空地落下一只，按「召唤初音雨」落下一群。前排相互碰撞、堆叠，远处落地后排成一层。 |
| 只下喜欢的款式 | 打开「布偶图鉴」，选好款式，点「只下这款」。 |
| 仔细看一看 | 拖动旋转，滚轮或双指缩放。放大后可以上下拖动。 |
| 送一张圣诞贺卡 | 调好角度，点「保存贺卡」下载隐藏按钮的 PNG。 |
| 听纯音乐 | 点右上角「开启音乐」播放《Jingle Bells》。点「关闭音乐」会同时关掉配乐和点按音效。默认静音，再次开启时从上次停下的位置续播。 |
| 重新开始 | 点「清理」移走近景和远景的布偶，树本身会留下。 |

电脑上可用空格暂停，回车召唤，G 打开图鉴，C 清理，R 还原视角。建议使用支持 WebGL 2 的浏览器并开启硬件加速。

## 本地运行

下载仓库后，在项目根目录执行以下命令，再打开 [本地预览](http://127.0.0.1:8000/)。

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

整个小玩具都在 [docs](docs/) 下，GitHub Pages 从 `main` 分支的 `/docs` 目录发布。网页直接读取同目录的模型数据、物理引擎和音乐，不需要安装包管理器或配置密钥。

- [index.html](docs/index.html) 包含界面、样式、标题图形和模型参数。[snow.js](docs/snow.js) 负责九款造型、灯光、镜头、图鉴、音频和碰撞。
- 页面只用一个播放器循环播放主曲，浏览器从备用格式中选择一个可用音源。手铃和竖琴通过 Web Audio 单独加载，任一音效缺失也可以听歌。切换到后台时暂停。浏览器支持 BroadcastChannel 时，另一张同站标签开始播放会关闭本页的声音。
- `panels.bin` 是从经典坐姿母版简化的几何数据。网页按款式批量绘制，自带运行所需的数据，不依赖模型仓库的在线状态。
- [Three.js r187](licenses/three.txt) 使用 MIT 许可。[Rapier 3D 0.21.0](licenses/rapier.txt) 使用 Apache 2.0 许可，`rapier.bin` 存储压缩后的浏览器模块。
- 近景用简化碰撞体和固定时间步长模拟。帽子和发梢偶尔会交错。远处的雪地每个位置只容纳一只，坐满后暂停生成。

## 署名

初音未来角色 © Crypton Future Media, INC.，布偶设计 三月八日。非官方同人习作，模型的参考出处见[资产目录](https://github.com/enginvactin-dotcom/miku-fufu-assets/blob/main/catalog.json)。本仓库未附带角色或布偶造型的商用及再分发授权。

《Jingle Bells》作曲 James Lord Pierpont，器乐演奏 [Kevin MacLeod](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100187)。[录音来源](https://commons.wikimedia.org/wiki/File:Jingle_Bells_(ISRC_USUAN1100187).mp3) 标注 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。保留全曲、原速与原调，降低音量 3.3 dB，转为 Opus 和 MP3。

竖琴与手铃取自 Versilian Studios 的 [VSCO 2 CE](https://versilian-studios.com/vsco-community/) 和 [VCSL](https://github.com/sgossner/VCSL)，按 [CC0](https://creativecommons.org/publicdomain/zero/1.0/) 使用。[声音记录](licenses/audio.json) 保留了选段和校验值。
