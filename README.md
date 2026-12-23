# 血糖探案 · 操作指南

30 秒打地鼠式低血糖科普小游戏。

**在线版：** <https://herrzily.github.io/sugar-detective/>

## 玩法和功能

- 每局 30 秒。甜品、糖果出现时敲掉，得 10 分；蔬菜、水果、医生出现时放过。
- 敲错会暂停计时并弹出一道题，答完继续；答对答错都会显示解析。
- 结束后显示结案报告、题目回顾和二维码；另有 12 道题的自测模式。
- 支持鼠标、触屏和数字键 1–9；页面切到后台会自动暂停。

## 文件说明

| 路径 | 作用 |
|---|---|
| `index.html` | 可直接打开的游戏成品。单文件，图片、字体、脚本全部内嵌。 |
| `src/template.html` | 页面结构、游戏界面和弹窗的 HTML。 |
| `src/styles.css` | 全部样式和响应式布局。 |
| `src/app.js` | 游戏规则、倒计时、计分、答题、音效和二维码。 |
| `src/sprites.js` | 五类目标插画和放大镜光标。 |
| `src/qrcode.js` | 二维码生成库（MIT）。 |
| `src/endcard.html` | 片尾卡版式源文件。 |
| `assets/poster-crop.jpg` | 首页封面海报。 |
| `assets/qr-game.png` | 静态二维码图片。 |
| `endcard-1920x1080.png` | 16:9 片尾卡成品。 |
| `endcard-1280x720.png` | 16:9 片尾卡小尺寸版本。 |
| `tools/build.mjs` | 把 `src/` 和资源打包成 `index.html`。 |
| `tools/serve.mjs` | 本地预览服务。 |
| `PUBLIC_URL.txt` | 公网地址，用于打包和二维码回退。 |

## 操作顺序

### 直接玩

1. 双击 `index.html`，或打开上面的在线地址。
2. 需要本地预览时运行：

   ```bash
   node tools/serve.mjs
   ```

   然后访问 `http://127.0.0.1:8765/`。

### 修改后重新生成

1. 改结构：`src/template.html`。
2. 改样式：`src/styles.css`。
3. 改玩法、计分、题库或音效：`src/app.js`；改目标插画或光标：`src/sprites.js`。
4. 运行：

   ```bash
   node tools/build.mjs
   ```

   重新生成 `index.html`。
5. 刷新浏览器确认效果，再提交并推送。GitHub Pages 会自动更新。

### 改二维码地址

1. 修改 `PUBLIC_URL.txt`。
2. 重新运行 `node tools/build.mjs`。
3. 需要时同步替换片尾卡里的二维码图片。

## 发布

`main` 分支根目录已启用 GitHub Pages，线上地址为：

<https://herrzily.github.io/sugar-detective/>
