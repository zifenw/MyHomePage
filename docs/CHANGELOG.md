## EvoPage（Evolution + Page）
### 8/25
```
git checkout -b feat-visit-counter
npm init -y
npm i express sqlite3
```
**Express Web 框架**

API 是 “应用程序编程接口”（Application Programming Interface）的缩写。它就像是软件之间交流的桥梁，让不同的系统、应用或服务能够互相“说话”。

### 8/24
#### 快速总结一个项目的文件结构
`tree /F /A`
/F：显示文件。
/A：用 ASCII 字符画树，而不是图形线条（方便复制）。

#### Old Format:
C:.
|   about.html
|   achievements.html
|   contact.html
|   hobbies.html
|   home.html
|   images.html
|   portfolio.html
|   README.md
|   skills.html
|   story.html
|
+---csss
|       style..css
|       style.about.css
|       style.skills.css
|
+---icons
|       arrow_drop_down_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|       favorite_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|       history_edu_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|       home_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|       image_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|       keyboard_double_arrow_left_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|       menu_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|       mood_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|       qq.svg
|       settings_accessibility_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|       sports_tennis_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|       wechat.svg
|
+---images
|       cactus.png
|       dino-lose.png
|       dino-run-0.png
|       dino-run-1.png
|       dino-stationary.png
|       ground.png
|       my_handsome_photo.jpg
|
+---pdfs
|       Zifeng_Wang_Resumes.pdf
|
\---scripts
        about.js
        cactus.js
        dino.js
        game.js
        grounds.js
        script.js
        utils.js

1. 前后端分离（前端放静态资源，后端处理数据库和 API）

2. 模块化（代码和资源分类清晰，方便维护和扩展）

3. 可扩展（以后要加日志、留言、用户系统，结构能支持）

#### 为什么用新分支？

1. 安全性

你现在的 main（或 master）分支是“老版本稳定版”。

如果直接在上面动手，一旦搞坏了，很难回退。

2. 可回溯

你可以随时对比 旧结构 vs 新结构 的差异。

如果新结构不满意，可以丢弃分支，不会污染主分支。


3. 协作性（即使你是单人项目也有好处）

以后你想展示“这是我在某个版本开始进行重构”的过程，Git 历史会很清晰。

`git branch <new-branch-name>`： 仅仅创建一条新的分支。

`git checkout <branch-name>`： 切换到一个已存在的分支。

而 `git checkout -b <new-branch-name>` 将 创建 和 切换 这两个步骤合二为一，非常高效。

`git checkout main`

`git merge refactor-structure`
#### New Format
C:.
|   README.md
|
+---backend
|   |   package.json
|   |   server.js
|   |
|   +---db
|   +---models
|   \---routes
+---docs
|       CHANGELOG.md
|       roadmap.md
|
+---frontend
|   +---css
|   |       about.css
|   |       skills.css
|   |       style.css
|   |
|   +---icons
|   |       arrow_drop_down_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|   |       favorite_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|   |       history_edu_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|   |       home_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|   |       image_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|   |       keyboard_double_arrow_left_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|   |       menu_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|   |       mood_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|   |       qq.svg
|   |       settings_accessibility_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|   |       sports_tennis_24dp_E8EAED_FILL0_wght400_GRAD0_opsz24.svg
|   |       wechat.svg
|   |
|   +---images
|   |       cactus.png
|   |       dino-lose.png
|   |       dino-run-0.png
|   |       dino-run-1.png
|   |       dino-stationary.png
|   |       ground.png
|   |       my_handsome_photo.jpg
|   |
|   +---pdfs
|   |       Zifeng_Wang_Resumes.pdf
|   |
|   +---public
|   |       about.html
|   |       achievements.html
|   |       contact.html
|   |       hobbies.html
|   |       home.html
|   |       images.html
|   |       portfolio.html
|   |       skills.html
|   |       story.html
|   |
|   \---scripts
|           about.js
|           cactus.js
|           dino.js
|           game.js
|           grounds.js
|           script.js
|           utils.js
|
\---tests