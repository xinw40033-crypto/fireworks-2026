# 烟花效果 - 2026 Happy New Year

一个基于 Web 的烟花效果应用，支持手势识别控制。

## 功能特性

- 5朵大小不一的烟花绽放
- 使用克莱因蓝 (#002FA7)、玫红 (#FF2E9F)、银白 (#F0F8FF) 三种颜色
- 摄像头手势识别控制
- 打开手：粒子散开成星星点点
- 握住手：粒子汇聚成"2026 Happy New Year"图案，四周绽放烟花

## 本地运行

1. 确保已安装 Python
2. 在项目目录运行：
```bash
python -m http.server 8000
```
3. 访问 http://localhost:8000

## 在线部署

### 方案一：GitHub Pages（推荐）

1. 创建 GitHub 仓库
2. 上传项目文件夹
3. 进入仓库 Settings → Pages
4. 选择 main 分支，点击 Save
5. 等待部署完成，访问提供的 URL

### 方案二：Vercel（推荐）

1. 访问 https://vercel.com
2. 使用 GitHub 账号登录
3. 点击 "New Project"
4. 导入你的 GitHub 仓库
5. 点击 "Deploy"

### 方案三：Netlify

1. 访问 https://netlify.com
2. 注册账号
3. 将项目文件拖拽到上传区域
4. 等待部署完成

## 注意事项

- 需要使用 HTTPS 协议才能访问摄像头
- 确保设备有摄像头权限
- 建议在光线充足的环境下使用
- 手机访问时，确保浏览器支持摄像头访问

## 技术栈

- HTML5 Canvas
- JavaScript (ES6+)
- MediaPipe Hands (手势识别)
- CSS3