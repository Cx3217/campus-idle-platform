# 校闲小栈 · 校园闲置交易平台（微信小程序）

校园闲置交易平台的微信小程序端，与 Web 端（`campus-idle-platform` 仓库）对应。包含首页、求购、发布、私信、个人中心五个 Tab，以及商品详情、一对一聊天、注册登录、资料编辑、收藏、订单、后台审核、数据看板、用户管理、敏感词管理等页面。

## 技术栈

- 原生微信小程序（WXML / WXSS / JS / JSON），未使用第三方 UI 框架
- 微信云开发：云函数 `aiAssistant` 代理调用阿里云百炼大模型，密钥只存云端
- 本地缓存作为演示数据源，`utils/api.js` 统一封装所有数据操作，页面不直接读写存储

## 目录结构

```
.
├── app.js / app.json / app.wxss   全局入口、页面注册、TabBar、统一背景
├── pages/                        页面目录
│   ├── index/  demand/  publish/  message/  my/     五个 Tab 页面
│   ├── detail/  chat/            商品详情、一对一私聊
│   ├── login/  register/  profile-edit/            账户体系
│   ├── collect/  orders/  goods-manage/            个人功能
│   ├── admin/  admin-dashboard/  admin-users/  admin-words/   管理端
│   └── splash/                   启动页
├── components/AiAssistant/       悬浮 AI 助手组件
├── utils/
│   ├── api.js                    数据访问层（账户、商品、私聊、订单、管理等）
│   ├── ai.js                     AI 对话与识图封装（含本地降级）
│   └── mockData.js               演示数据
├── cloudfunctions/aiAssistant/   AI 云函数（真 AI，密钥云端隔离）
├── images/                       背景、Logo、商品图、TabBar 图标
├── 使用说明.md                    功能与使用说明
└── 云开发开通与部署.md             云开发环境配置步骤
```

## 运行方式

1. 打开微信开发者工具，选择「导入项目」，目录指向本仓库根目录。
2. 填写 AppID：`wxcf29badffa92b05e`（或使用你自己的 AppID）。
3. 云开发环境 ID：`cloud1-d8ggfwh5bf0db5a41`。若用你自己的环境，需修改 `app.js` 中的 `wx.cloud.init` 环境 ID，并重新部署云函数。
4. 在 `cloudfunctions/aiAssistant` 目录上右键「上传并部署：云端安装依赖」。
5. 点击「编译」即可在模拟器预览；点「预览」扫码可在真机体验。

> AI 对话与识图走云函数真实调用；云函数不可用时自动降级为本地知识库回答。

## 主要功能模块

| 模块 | 说明 |
| --- | --- |
| 商品与审核 | 发布需审核，未审核商品不外显；管理员可审核、上下架、删除 |
| 一对一私聊 | 按双方 ID 组合作为会话键，A 发的消息切到 B 账号可见并回复 |
| 账户体系 | 注册优先、头像上传、资料编辑、封禁与角色管理 |
| 数据隔离 | 按用户 ID 后缀隔离各自发布、收藏、订单等数据 |
| AI 能力 | 真 AI 对话与图片识别发布（qwen-plus / qwen3-vl-plus） |
| 管理端 | 数据看板、用户管理、敏感词、审核、全部商品与交易 |

## 演示账号

管理员 `admin`，普通用户 `C`、`B`、`641`，密码可填任意非空值（演示用途）。

## 注意事项

云函数 `cloudfunctions/aiAssistant/index.js` 中为演示方便内置了百炼 API Key。实际部署请改为云函数环境变量，避免密钥泄露。小程序以本地缓存为数据源，换设备数据不同步，仅用于演示。
