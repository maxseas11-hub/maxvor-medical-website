# Maxvor 八语言维护

英语页面继续使用原网址。西班牙语、巴西葡萄牙语、阿拉伯语、俄语、德语、日语、韩语分别使用 `/es`、`/pt`、`/ar`、`/ru`、`/de`、`/ja`、`/ko`。阿语页面和后台阿语译文编辑框从右向左排列。

## 编辑和审核

1. 打开 `/admin` 的 **Languages & Translations**，选择目标语言及内容类型。左栏显示英文原文，右栏编辑译文。草稿随编辑保存在当前浏览器。
2. 需要在另一台电脑继续时，先选相同语言，再用 **Export JSON** 和 **Import JSON** 交接。导入以同名字段的文件版本为准，状态恢复为待审核。
3. 审核产品名称、简介、功能、适用场景和规格。每项规格用半角冒号分隔名称和值。审核文章的标题、摘要和正文。正文用空行分隔段落与小标题，小标题以 `## ` 开头。文章有相关链接时，可同时翻译链接文字。注意型号、单位、临床用途及证书适用范围与英语原文一致。
4. 点击 **Approve for export**，导出审核通过的文件。翻译工作台只处理译稿，产品状态、文章状态和其他英文内容仍由现有后台管理。

## 发布与两台电脑同步

1. 开工或发布前从 GitHub 更新目标分支，并在仓库里运行 `npm run cms:snapshot` 读取生产后台内容。首次记录基线，后续对比产品、文章、分类、菜单、页面与 SEO 设置。快照保存在仓库外的 `../releases/cms-history`，两台电脑需要共享对比历史时可传递这个目录。译稿审核后运行 `npm run translations:stage -- <已审核的JSON路径>`，脚本将译稿写入 `src/i18n/published.json`，保留文件未列出的既有条目。复查 Git 差异，尤其注意另一台电脑也修改过的译文。
2. 将审核后的代码和译文一并推送至 GitHub。从同一个提交运行 `npm run build`，检查英语原网址、其他语言网址、阿语阅读方向、产品参数和询价表单。运行 `node package_dist.cjs <输出ZIP路径>`，生成包含 `_localized/`、`sitemap.xml` 和 `web.config` 的静态发布包。
3. 将发布包和同一提交的 `deploy_maxvor_safe.ps1` 交给有 IIS 权限的维护人员。在服务器上提供实际站点目录和 ZIP 路径。

   ```powershell
   .\deploy_maxvor_safe.ps1 -StaticOnly -TargetDir 'D:\wwwroot\maxvor' -ZipFile 'C:\Users\Administrator\Desktop\maxvor-medical-website-dist.zip'
   ```

   静态发布会先将现有后台数据备份到站点目录之外，再更新静态文件。上线后直接访问 `/`、`/es`、`/ar/products` 和 `/sitemap.xml`，检查英语入口、语言标记、阿语阅读方向和站点地图。抽查近期在后台修改的内容，使用经同意的测试询价核对实际投递，再向另一台电脑交接发布提交号。

首页、目录、关于、联系、FAQ、资质和资源入口已提供当地语言版本。明细尚无审核译文时显示英文并提供英文原页链接。已审核的明细译文随构建加入站点地图与语言关联标记。发布后，可按语言前缀检查 Search Console 中的收录与自然搜索表现，并按询价中的语言字段复盘咨询。

语言列表和审核流程参考 [Homefira 多语言文档](https://github.com/bowei000601-commits/homefira/blob/main/docs/EIGHT-LANGUAGE-GUIDE.zh-CN.md)。
