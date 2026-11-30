# 深鲸图寻 · dsh-image-gallery

**在 DSH 会话里集中看图片，顺手搜消息。** 长聊天里找一张旧图，不用再往上翻到吐血；搜一句话，也不用从头滚。

## 入口在哪

装好后，**不用去左侧栏找**。看任意一条助手回复下方的操作栏（复制 / 赞 / 踩 那一排），最右边会多出两个图标：

![入口位置：每条助手回复下方的操作栏，六宫格=本会话图片，放大镜=搜索本会话](https://raw.githubusercontent.com/feely0208/dsh-image-gallery/main/docs/where-to-find.png)

- ① 六宫格 = **本会话图片**
- ② 放大镜 = **搜索本会话**

## 解决什么

DSH 的图片散在几百条消息里，翻历史找图是体力活。装了这个插件，每条助手回复下方多两个入口：

- 🖼 **本会话图片**：按日期分组的缩略图墙 → 大图 / 左右翻 / 下载 / 定位到原消息
- 🔍 **搜索本会话**：输入关键词，结果显示角色、时间、命中片段，点击定位并高亮

## 功能

- 图片墙：当前会话全部图片，按日期分组，缩略图懒加载
- 大图：左右键切换、Esc 关闭、单张原图下载
- 定位：滚到图片/消息所在位置并高亮（长会话会自动上滚加载历史）
- 搜索：当前会话正文全文搜索，支持回车打开第一条、结果点击定位
- 主题：跟随 DSH 深色/浅色主题
- 隐私：只读本机会话日志与附件，**不联网、不上传、不写任何数据**

## 安装

```bash
# 从 npm 安装到 DSH profile（重启桌面端生效）
dsh plugin --profile <profile> add @deepwhale-cn/dsh-image-gallery
```

本地开发也可以 `link:` 到源码目录；`package.json` 已包含 `exports["./client"]`，声明 `dsh.client` 的插件两者缺一不可。

## 边界

- 只覆盖**当前会话**，不跨会话；
- 搜索不含工具输出，避免噪音；
- 定位依赖会话列表把消息渲染出来：长会话第一次点会先上滚加载历史，可能要等几秒；
- 会话日志是追加写的多帧 zstd，需要系统有 `zstd`（macOS `brew install zstd`）；没有时降级尝试 Node 内置 zstd。

## 版本

1.0.0 —— 首个可用版本：图片墙、大图、下载、定位、会话搜索。

MIT · 温州深鲸智能科技有限公司 · powered by dwh · https://deepwhale.org.cn

<p align="right"><a href="https://deepwhale.org.cn"><img src="https://raw.githubusercontent.com/feely0208/dsh-image-gallery/main/docs/badge.png" alt="powered by dwh" width="264"></a></p>
