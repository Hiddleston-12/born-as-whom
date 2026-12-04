# 背景音乐放这里

三条线各一首，配置在 `../audio.js` 顶部的 `TRACKS`：

```js
const TRACKS = {
  main: 'assets/audio/video_20261204_221234.mp3', // 抽一次出生
  A: 'assets/audio/video_20261204_221234.mp3',    // 案例・我
  B: 'assets/audio/video_20261204_230339.mp3',    // 案例・甄嬛
};
```

换曲子就改对应的那一行，文件放进这个文件夹。留空会借用 `main` 那首；某一首找不到会退回其他能用的，三首都找不到时页面上的开关会自动隐藏。

在 GitHub 网页上可以直接拖进来：Add file → Upload files。
