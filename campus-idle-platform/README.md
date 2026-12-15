# 校闲小栈 · 校园闲置交易平台（Web 端）

一个面向校园场景的闲置物品交易系统，包含商品发布与审核、求购广场、收藏、留言、一对一私信、交易记录、AI 识图发布、AI 智能助手和管理员后台数据看板。本页面是网页端，另有独立仓库 `campus-idle-miniprogram` 为对应的微信小程序端。

## 技术栈

- 后端：Spring Boot 2.x、Java、JSON 文件持久化（Fastjson2）、阿里云百炼大模型（识图 / 对话）、阿里云 OSS 图片上传
- 前端：Vue 2、Element UI、axios、原生 SVG 图表（看板）
- 数据：以工程内 `data/*.json` 作为演示数据存储，无需数据库

## 目录结构

```
.
├── pom.xml                       Maven 构建配置
├── src/main/java/com/campus/     后端源码
│   └── idle/
│       ├── controller/           接口层（CompatController 为前后端兼容聚合核心）
│       ├── service/              服务接口
│       ├── service/impl/         服务实现（JSON 文件读写）
│       ├── entity/               实体类
│       ├── util/                 工具类（JsonFileUtil / AiVisionUtil 等）
│       └── config/               配置类（跨域、OSS、WebSocket）
├── data/                         演示数据（商品、用户、消息、订单等 JSON）
├── vue-frontend/                 前端工程
│   ├── src/views/                页面（首页、详情、发布、私信、个人中心、管理后台等）
│   ├── src/components/           公共组件（导航、商品卡、AI 助手）
│   └── src/router/               路由与权限守卫
└── 修复说明.md                    开发与修复记录
```

## 运行方式

环境要求：JDK 8+、Maven、Node.js + npm。

1. **启动后端**（默认 8080 端口）

   ```bash
   mvn clean package
   java -jar target/*.jar
   ```

2. **启动前端**（默认 8081 端口）

   ```bash
   cd vue-frontend
   npm install
   npm run dev
   ```

3. 浏览器访问 `http://localhost:8081`。前端通过 `axios` 以 `withCredentials` 携带 Session 与后端通信。

> 说明：`node_modules`、`dist`、`target` 等依赖与编译产物未上传，按上面命令本地生成即可。

## 主要功能模块

| 模块 | 说明 |
| --- | --- |
| 商品与审核 | 发布即进入待审核，管理员通过后才会出现在首页与详情 |
| 求购广场 | 发布求购需求、联系发布人 |
| 私信 | 与指定用户一对一聊天，按对方 ID 隔离会话 |
| 收藏 / 留言 / 订单 | 个人维度的数据隔离展示 |
| AI 能力 | 发布页图片识别自动回填；全站悬浮 AI 助手 |
| 管理后台 | 审核、商品管理、用户管理、敏感词、可视化数据看板 |

## 演示账号

管理员账号 `admin`，普通用户如 `C`、`B`、`641`，密码可填任意非空值（演示用途）。

## 注意事项

源码中为演示方便，存在硬编码的 OSS AccessKey 与大模型 API Key。它们仅用于本地演示，实际部署务必改为环境变量或密钥管理服务，避免泄露造成损失。
