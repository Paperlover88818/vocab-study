# 拾词 · 单词学习网页原型

打开 `index.html` 即可体验，不需要安装依赖或启动服务。

当前原型包含：

- 示例词本、今日待复习统计和学习日历
- 粘贴单词列表、CSV/TSV 表格；支持逗号、分号、制表符、竖线及常见中英文表头
- 导入预览可校对单词、释义、音标、词性和例句；重复词会自动去重并提示
- 单词卡片翻面，以及「不太会 / 有点印象 / 已经熟练」熟练度标记
- 自建词本分类；可重命名、移动词本，按分类筛选；删除分类不会删除词本
- 每批导入默认创建一个词本，也可以选择追加到现有词本；追加时自动跳过重复单词
- 可从词库单独开始某个词本的学习，或确认后删除整本及其进度
- 蓝灰色与骄傲彩虹两款皮肤；主题选择包含在账号云同步状态中
- 待复习、已掌握筛选，词库搜索
- 未配置云端时使用浏览器 `localStorage` 保存词本与学习状态

导入识别目前是浏览器本地的文本和表格格式整理，不会调用 AI 服务。支持 `.txt`、`.csv`、`.tsv`，也可直接从 Excel/表格复制单元格再粘贴；暂不直接读取 `.xlsx`、PDF 或图片。

## 开启账号与多设备同步

同步功能已接入 Supabase 邮箱密码登录与云端状态存储；需要先创建自己的 Supabase 项目（免费层即可）。网页中只使用 Supabase 的公开 publishable key，不要放入 `service_role` 私密密钥。

1. 在 Supabase 创建项目，在 SQL Editor 运行同目录的 `supabase-schema.sql`。
2. 将项目 URL 与公开的 anon/publishable key 填入 `sync-config.js`。不要填 `service_role` key。
3. 在 Supabase Authentication 设置允许的 Redirect URL，加入 GitHub Pages 网站地址；部署网站使用 HTTPS。
4. 通过 HTTP(S) 网页访问并点击右上角账号图标登录。直接双击 `index.html` 时，账号登录无法正常回跳。

首次登录会合并本机与云端词本；学习状态写入用户专属行，并启用行级安全策略。要正式上线，还需要部署网页、设置邮箱发送服务和域名回跳地址。

## 部署到 GitHub Pages

仓库的 `main` 分支收到更新后，GitHub Actions 会自动发布静态网页。首次启用时，在仓库 Settings → Pages → Build and deployment 中选择 `GitHub Actions`。公开仓库页面地址为 `https://<你的 GitHub 用户名>.github.io/vocab-study/`；然后将该地址加入 Supabase Authentication 的 Redirect URLs。

这是可交互原型，不是完整商业服务。复杂文档/图片的 AI 识别与真实 AI 词义补全仍需后续接入模型 API。
