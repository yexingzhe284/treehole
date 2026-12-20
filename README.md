# 树洞 V2.0（Node.js + SQLite 二次开发）



* 学号：249210212

* 姓名：叶星喆

* 课程：Web 应用与开发

在课程提供的「树洞 V2.0」基础上二次开发：美化界面、增加点赞互动、学号子路由、留言者 IP 归属省份展示，并附本地 / 云端部署方案。

## 一、技术栈



* 后端：Node.js + Express 4

* 数据库：SQLite（better-sqlite3，数据库文件 `db/treehole.db`，首次启动自动生成）

* 前端：原生 HTML + CSS + JavaScript（Fetch / AJAX，无刷新点赞）

## 二、目录结构



```
treehole/
├── server.js              # 后端入口：路由、API、数据库初始化、IP 省份解析
├── package.json           # 依赖与启动脚本
├── db/
│   └── treehole.db        # SQLite 数据库（运行后自动生成，含 4 条演示留言）
├── public/
│   ├── index.html         # 首页（表单 + 留言列表）
│   ├── css/style.css      # 界面美化样式
│   └── js/app.js          # 前端逻辑：列表渲染、提交校验、AJAX 点赞
└── README.md              # 本说明文档
```

## 三、本地运行



1. 安装依赖：



```
npm install
```



1. 启动服务：



```
node server.js
```



1. 浏览器访问（注意是学号子路径，不是根路径）：



```
http://localhost:3000/249210212
```

根路径 `http://localhost:3000/` 会自动 302 跳转到学号路径。

## 四、功能清单（对照作业要求）



| 作业要求                                     | 实现情况                                                                   |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| 每条留言下方 👍 按钮 + 数字，点击 +1，AJAX / Fetch 无刷新 | 已实现：`POST /学号/api/messages/:id/like`，前端只更新当前按钮数字，不刷新页面                 |
| 输入校验：昵称 / 内容为空时弹窗（Alert）+ 红字提示，阻止请求      | 已实现：前端 `alert` + 页面红字 `#errorTip`，后端二次校验返回 400                         |
| 界面美化：更换背景、字体、卡片阴影等，不沿用原始模板               | 已实现：紫蓝渐变背景、半透明白卡片、圆角阴影、按钮动效、响应式布局                                      |
| 后端点赞 API，数据库增加 `likes` 字段（默认 0）          | 已实现：建表语句含 `likes INTEGER DEFAULT 0`                                    |
| 所有功能路径修改为 `/学号`（首页为 `域名/249210212`）      | 已实现：Express Router 子路由，`app.use('/249210212', router)`，静态资源同样挂载在学号路径下  |
| 获取留言者 IP 并解析所属省份，至少展示 4 条留言及省份           | 已实现：服务端读取 `req.ip`（trust proxy 支持反向代理），公网 IP 调用归属接口解析省份；首次启动内置 4 条演示留言 |
| 数据库文件随源码包提交                              | 已实现：`db/treehole.db` 一并打包                                              |

### IP 省份说明



* 内网 / 本机访问（127.0.0.1、10.x、172.16–31.x、192.168.x 等）显示「本地网络」。

* 公网 IP 通过 `http://ip-api.com` 免费接口解析省份；接口不可达时显示「未知」，不影响留言与点赞主流程。

## 五、部署上线

### 方式 A：本地机器 + ngrok 对外提供 URL（必做）



1. 先按「三、本地运行」确认 `http://localhost:3000/249210212` 可正常访问。

2. 下载安装 ngrok（[https://ngrok.com/download](https://ngrok.com/download) ），注册账号后在官网复制个人 Authtoken，执行：



```
ngrok config add-authtoken <你的Authtoken>
```



1. 把本地 3000 端口映射到公网：



```
ngrok http 3000
```



1. 终端会给出一个公网地址，形如 `https://xxxx.ngrok-free.app`。老师访问时需带上学号路径：



```
https://xxxx.ngrok-free.app/249210212
```



1. 注意：ngrok 免费版每次重启后临时域名会变化；服务端已开启 `trust proxy`，可从 `X-Forwarded-For` 读取真实留言者 IP。

### 方式 B：Render 云端部署（选做）



1. 注册 GitHub 账号，将本项目代码上传到一个新仓库（`node_modules` 无需上传，见 `.gitignore`）。

2. 注册 Render（[https://render.com](https://render.com) ，可用 GitHub 登录）。

3. 点击 **New + → Web Service**，选择刚上传的 GitHub 仓库。

4. 配置：

* Build Command：`npm install`

* Start Command：`node server.js`

1. 点击 **Deploy**，等待几分钟后得到形如 `https://xxxx.onrender.com` 的网址，访问：



```
https://xxxx.onrender.com/249210212
```



1. Render 免费版长时间无访问会休眠，再次打开需等待冷启动，属正常现象。

## 六、AI 使用情况说明（提交表格最后一列可直接复制）

* **是否使用 AI**：是，仅作为辅助工具。

* **使用部分**：项目主体代码与功能逻辑由本人独立完成；AI 仅用于局部细节优化，包括界面样式微调、说明文案润色、代码格式整理，以及协助排查个别报错。

* **使用平台**：豆包（Doubao）。

* **思路与过程**：先按作业要求梳理功能点并自行编写实现，在样式细节、表述措辞等环节借助 AI 给出参考建议，再由本人核对、修改并在本地运行验证通过。