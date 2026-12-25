# Cao's Blog（caozhenyu.site）

按朋友 `zhangweikunqi.site` 的博客版式重做的个人静态博客。当前是**本地预览版**，域名 `caozhenyu.site` 尚未注册，也还没有发布到公网。

## 本地预览

在这个目录打开终端：

```powershell
node preview.js
```

然后访问：

- 首页：<http://127.0.0.1:4174/>
- 文章：<http://127.0.0.1:4174/articles.html>
- 相册：<http://127.0.0.1:4174/gallery.html>
- 关于：<http://127.0.0.1:4174/about.html>

预览端口是 `4174`，不会影响旧站点的 `4173`。

## 这个版本包含

- 顶部导航：品牌、搜索、深浅色切换、头像。
- 首页大图轮播（3 张风景图）+ 浮动侧边导航。
- 三栏首页：个人资料、频道、最近更新、相册、年度回顾、主题索引、便签。
- 4 篇记录（来自旧站点的说说）和 25 张照片。
- 文章列表：频道筛选 + 搜索。
- 文章详情：照片墙、灯箱、上一篇/下一篇。
- 相册：按记录分组，25 张照片，灯箱支持键盘左右切换。
- 关于页：资料、标签、邮箱、QQ、所在地和照片。
- 手机端菜单、响应式布局、深色模式。
- 纯静态网站，无第三方依赖、无外部字体或 CDN 请求。

## 内容来源

首页的内容不是手写的，来自旧站点：

```text
personal-site/data/site.json
personal-site/data/uploads/
```

所以以后如果还在旧站点的后台里更新说说：

```powershell
# 1. 更新文字、文章和相册索引
node scripts/build-content.js

# 2. 重新导出图片（需要 Python + Pillow）
python scripts/export-media.py
```

首页大图使用旧站点的三张风景背景（`public/backgrounds/`，Unsplash 免费素材）；它们不是旧站点里的上传照片。个人照片只在文章和相册里出现。以后想换成自己的照片，改 `scripts/export-media.py` 里的 `HERO_SOURCES` 再重跑即可。

## 正式发布到 GitHub Pages

### 1. 先注册域名

`caozhenyu.site` 目前未注册（DNSPod 查询为未注册状态）。需要先在任一家可备案/可实名注册域名的服务商购买，例如阿里云或腾讯云/DNSPod，并完成实名认证。购买后再设置 DNS。

### 2. 建 GitHub 仓库并上传文件

GitHub 用户名是 `caozhenyudawang`，仓库名请用：

```text
caozhenyudawang.github.io
```

- 登录 GitHub，新建一个仓库：Repository name 填 `caozhenyudawang.github.io`，选择 **Public**，**不要勾选 Add a README file**。
- 打开本地 `caozhenyu-site` 文件夹，选中里面的**内容**（不是整个文件夹），上传到仓库根目录。可以先不传 `CNAME.example`；它只是以后绑定 `caozhenyu.site` 时要用的模板。
- 在仓库的 **Settings → Pages** 里，把发布分支设为 `main`、发布目录设为 `/ (root)`。
- 等 1～3 分钟，访问 `https://caozhenyudawang.github.io/` 检查。这里先使用免费的 GitHub Pages 地址。

域名 `caozhenyu.site` 买好之后，再新建一个名为 `CNAME` 的文件，内容写 `caozhenyu.site`，上传到仓库根目录；然后在 **Settings → Pages** 的 Custom domain 里填 `caozhenyu.site`，开启 **Enforce HTTPS**。

### 3. 配置域名解析

在域名解析服务商那里添加 GitHub Pages 的记录（以 GitHub 官方给出的地址为准）：

- 根域名 `@` 的 A 记录：
  - `185.199.108.153`
  - `185.199.109.153`
  - `185.199.110.153`
  - `185.199.111.153`
- `www` 的 CNAME 指向 `<你的用户名>.github.io`

说明：GitHub Pages 是境外托管，通常**不需要办理中国大陆 ICP 备案**，因此不会显示国内备案号；但网站内容、隐私和个人信息保护仍需自己注意。网站上会公开你的邮箱和 QQ，电话未放到新站页面里。是否保留邮箱可以再决定。

如果之后想用自己的照片作为首页大图，或者要移除公共邮箱，直接修改 `assets/js/content.js` 或相关脚本后重新上传即可。

## 文件结构

```text
caozhenyu-site/
├─ index.html            首页
├─ articles.html         全部文章
├─ article.html          文章详情（?id=...）
├─ gallery.html          相册
├─ about.html            关于
├─ preview.js            本地静态预览服务器
├─ CNAME.example         以后绑定 caozhenyu.site 时才改名为 CNAME
├─ .nojekyll             GitHub Pages 不跑 Jekyll
├─ robots.txt
├─ assets/
│  ├─ css/site.css
│  ├─ js/content.js      由旧站点导出的内容数据
│  ├─ js/site.js         页面渲染、搜索、灯箱、轮播、主题
│  └─ images/
│     ├─ avatar.png
│     ├─ hero/           3 张首页风景大图
│     └─ posts/          25 张说说图片 + 缩略图
└─ scripts/
   ├─ build-content.js   旧站点内容 → content.js
   └─ export-media.py    旧站点图片 → 网页优化图片
```
