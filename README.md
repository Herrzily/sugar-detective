# 血糖探案 · 互动科普小游戏

> 高血糖居民，怎么会诱发低血糖？

一个 30 秒的打地鼠式小游戏：地鼠换成了**甜品、糖果、蔬菜、水果、医生**。只敲「快糖刺客」（甜品、糖果），放过「稳糖帮手」（蔬菜、水果、医生）；误敲就弹出一道糖尿病低血糖题，计时暂停，答完继续。最后是结案报告、题目复盘和二维码。

**在线玩：** <https://herrzily.github.io/sugar-detective/>

**配套手册：** <https://herrzily.github.io/sugar-detective/handbook.html>

**制作手记：** <https://herrzily.github.io/sugar-detective/making-of.html>

---

## 制作思路（摘要）

完整过程见[制作手记](https://herrzily.github.io/sugar-detective/making-of.html)。这里先记下三个关键取舍：

- 你发来的链接是 Scratch《打地鼠》游戏制作教程，主题来自你附的海报。我取教程的骨架（随机出现、点击、计分、30 秒），把木锤换成海报里的放大镜，把地鼠换成甜品、糖果、蔬菜、水果、医生。
- 规则先拍板：只敲甜品、糖果；蔬菜、水果、医生是稳糖帮手；误敲要答题并暂停计时。答题不罚时、不出局，题目按误敲的类别优先抽取，12 道题的答案分布为 A 2 / B 3 / C 4 / D 3。
- 视觉按 Guizang 的编辑部语法来做：纸黄、墨黑、旧红，绿色只给「稳糖帮手」；目标插画和光标用 SVG 重画，海报底部生成错乱的标签裁掉。手册和制作手记直接用 guizang-page-skill 渲染。

## 玩法

- 每局 30 秒。甜品、糖果冒头就敲，敲中得 10 分；漏掉快糖断连击，但不扣分。
- 蔬菜、水果、医生冒头要放过。误敲后必须答一题，计时暂停；答对答错都给解析，答完继续。
- 倒计时结束看「结案报告」：查获、误伤、漏网、答题正确率，以及本轮题目的逐题解析。
- 想专门练题，可以点「先做 12 道题」进入笔试模式。题序每轮打乱，答完立刻看解析。
- 结束页的二维码指向当前访问地址；用 `file://` 打开时回退到 `PUBLIC_URL.txt` 里的公网地址。
- 桌面端支持鼠标、键盘数字键 1–9；手机端支持触屏。页面切到后台会自动暂停。声音可关闭，最佳成绩存在浏览器本地。

## 文件

| 文件 | 用途 |
|---|---|
| `index.html` | 游戏本体。单文件，图片、字体、二维码库、脚本全部内嵌，可离线打开。 |
| `handbook.html` | 用歸藏 Page 排版的配套题解手册（杂志风 / 牛皮纸主题，字体已内嵌）。 |
| `making-of.html` | 用歸藏 Page 排版的制作手记（杂志风 / 墨水经典主题），记录规则、视觉、去 AI 味和测试过程。 |
| `endcard-1920x1080.png` | 16:9 片尾二维码卡。 |
| `endcard-1280x720.png` | 同一张卡的小尺寸版本，也用作 `og:image`。 |
| `assets/poster-crop.jpg` | 用户提供的《慢性病探案》海报，裁掉了底部误生成的字样。 |
| `assets/qr-game.png` | 指向在线游戏的二维码。 |
| `assets/making-of/` | 制作手记里的运行截图和片尾卡图。 |
| `src/` | 游戏源码：模板、样式、逻辑、目标插画 SVG、二维码库、片尾卡模板。 |
| `tools/` | 构建、手册渲染和浏览器自动化测试脚本。 |

## 本地查看

直接双击 `index.html` 即可；也可以：

```bash
node tools/serve.mjs
# http://127.0.0.1:8765/
```

## 重新生成

```bash
# 1) 游戏：内嵌字体和海报，输出单文件 index.html
node tools/build.mjs

# 2) 手册：用 guizang-page-skill 渲染；--embed 把字体也内嵌
node "C:/Users/Hezil/.dsh/profiles/desktop/node_modules/dsh-guizang-design/skills/guizang-page-skill/scripts/render.mjs" handbook.md handbook.annotations.json handbook.html --style magazine --theme kraft-paper --embed
node tools/postprocess-handbook.mjs

# 3) 制作手记
node "C:/Users/Hezil/.dsh/profiles/desktop/node_modules/dsh-guizang-design/skills/guizang-page-skill/scripts/render.mjs" making-of.md making-of.annotations.json making-of.html --style magazine --theme ink-classic --embed
node tools/postprocess-handbook.mjs making-of.html "《血糖探案》制作手记：从一条打地鼠教程和一张旧报纸海报出发，记录规则取舍、视觉转译、去 AI 味和上线测试过程。"

# 4) 片尾卡
node tools/endcard-shot.mjs
```

`assets/qr-game.png` 和片尾卡里的二维码都指向 `PUBLIC_URL.txt` 写的地址。如果换了部署地址，用 `qrcode` 重新生成二维码，再重跑片尾卡脚本即可。

## 科学口径

- 糖尿病病友血糖低于 **3.9 mmol/L** 按低血糖处理；非糖尿病成人标准不同、低血糖也更少见。
- 使用胰岛素或磺脲类等降糖药的人，进食不足、运动过量、饮酒或药量与进食不匹配时，可能出现低血糖。
- 清醒、能吞咽时按 **15-15 原则**：15 克快吸收碳水，15 分钟后复测；还低就重复。巧克力、蛋糕脂肪多，升糖慢，不作为首选。
- 意识不清时不要喂食，侧卧并立即呼叫急救；有胰高血糖素且会使用时按急救指导处理。
- 游戏为了记规则做了简化：甜品、糖果不是「一口都不能吃」，水果也不是「随便吃」。关键是份量、搭配和用药匹配。

科普不替代医生诊疗，用药请遵医嘱。

参考资料：

- [NHS · Low blood sugar (hypoglycaemia)](https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/)
- [CDC · Treatment of Low Blood Sugar (Hypoglycemia)](https://www.cdc.gov/diabetes/treatment/treatment-low-blood-sugar-hypoglycemia.html)
- [CDC · Diabetes Meal Planning](https://www.cdc.gov/diabetes/healthy-eating/diabetes-meal-planning.html)
- [WHO · Healthy diet](https://www.who.int/news-room/fact-sheets/detail/healthy-diet)
- 中华医学会糖尿病学分会. 中国 2 型糖尿病防治指南（2020 年版）.
- Stuart K, Field A, Raju J, Ramachandran S. Postprandial Reactive Hypoglycaemia: Varying Presentation Patterns on Extended Glucose Tolerance Tests and Possible Therapeutic Approaches. *Case Reports in Medicine*, 2013.

## 素材说明

- 玩法参考小红书视频《打地鼠》游戏制作（Scratch 小游戏），按其「目标随机出现、点击计分、倒计时」的结构重做成了网页科普版；没有使用原视频的素材或脚本。
- 主题海报由用户提供。
- 五类目标的插画、放大镜光标、界面图形用 SVG 手绘；音效由 Web Audio 实时合成，没有外链音频。
- 字体为 Noto Serif SC 与 Noto Sans SC（SIL Open Font License 1.1），按页面实际用字做了子集内嵌。
- 二维码生成库为 qrcode-generator（MIT，Kazuhiko Arase）。
