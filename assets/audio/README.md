# 背景音乐放这里

把音乐文件命名为 `bgm.mp3`（也认 `bgm.m4a` / `bgm.ogg` / `bgm.wav`）放进这个文件夹，页面加载时会自动找到，第一次点击后循环播放。主模式和甄嬛线共用同一首。

文件名不一样也没关系，改 `../audio.js` 顶部的 `TRACK`：

```js
const TRACK = 'assets/audio/你的文件名.mp3';
```

在 GitHub 网页上可以直接拖进来：Add file → Upload files。
