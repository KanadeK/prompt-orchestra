# Prompt Orchestra

**v0.1.0**：用可读的时间轴乐谱编排 Agent/Prompt 工作流，并在本地完成模拟、成本估算、回放和导出。

默认的 deterministic mock provider 不需要 API Key；三份随仓库提交的样例（研究摘要、代码审查、内容生产）均可离线运行。每个 step 都有输入输出 schema、依赖、串并行模式、条件、重试和成本估算；运行前 schema 不匹配会被阻止，运行后会生成可回放 receipt。

```bash
npm ci
npm run dev
```

界面支持选择样例、编辑输入、运行真实核心逻辑，并导出 workflow JSON、receipt JSON 与 Mermaid 图。浏览器 receipt 只保存在本机 IndexedDB；可选 OpenAI-compatible adapter 的密钥由调用方本地保管，错误信息会掩码 key 形态内容。

完整命令、架构、测试、竞品差异和贡献方式请见英文 [README](README.md)。
