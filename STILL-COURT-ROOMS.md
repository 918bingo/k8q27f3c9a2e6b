# 清心庭房间服务

GitHub Pages 上的预览可直接单人使用。多人房间需要持续运行的 Node.js 服务，并使用浏览器可访问的 HTTPS / WSS 地址。当前公网预览尚未部署此服务。

## 本机运行

在仓库主分支进入 `still-court-src/`，执行

```sh
npm ci
npm run build
npm start
```

默认打开 http://127.0.0.1:8080/ 。在两个浏览器窗口中打开房间，选择相同编号并点击连接，即可看到彼此。服务支持 1–8 号房间，每房最多 12 人。离开或断开后人物会消失。

## 公网部署

将 `still-court-src/` 部署到支持长期运行 Node.js 和 WebSocket 的主机。构建命令为 `npm ci && npm run build`，启动命令为 `npm start`。在托管平台设置 `HOST=0.0.0.0` 和平台提供的 `PORT`。由平台提供 HTTPS 和 WebSocket 转发。

通过服务自身的 HTTPS 页面使用时，房间地址会自动填写。若从 GitHub Pages 打开预览，在房间窗口填写服务的 WSS 地址，例如 `wss://你的服务域名/rooms`，再连接。浏览器会把人物位置、朝向和动作发送给所填写的服务。服务重启后房间状态会清空。

## 文件

- `room-server.mjs` 提供页面与实时房间。
- `rooms.js` 负责客户端连接与断开。
- 当前房间使用临时编号，没有账号和持久化记录。正式运营时需按业务需求选择身份与管理方案。
