# 拾词 · 单词学习网页原型

打开 `index.html` 即可体验，不需要安装依赖。

当前包含词本整理、灵活导入、间隔复习、熟练度标记、蓝灰色与骄傲彩虹主题，以及 Supabase 邮箱密码登录和多设备同步。

导入识别目前在浏览器本地整理文本和表格，不会调用 AI 服务。支持 `.txt`、`.csv`、`.tsv` 和直接粘贴表格内容；暂不直接读取 `.xlsx`、PDF 或图片。

## 账号与多设备同步

项目使用 Supabase 邮箱密码认证与云端状态存储。前端只使用公开 publishable key，不要放入 `service_role` 私密密钥。数据库结构见 `supabase-schema.sql`，线上回跳地址已加入 Supabase Authentication。

## 部署

GitHub Pages： https://paperlover88818.github.io/vocab-study/

`main` 分支更新会自动触发 GitHub Actions 发布。

这是可交互原型。复杂文档和图片的 AI 识别，以及真实 AI 释义补全，仍需后续接入模型 API。
