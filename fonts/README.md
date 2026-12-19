# MiSans（字体说明）

> 许可提示：本文件夹的 MiSans 字体软件**不属于**项目代码的 AGPL-3.0 许可，仍按下面的《MiSans 字体知识产权许可协议》使用。代码许可见 [../LICENSE](../LICENSE)、[../NOTICE](../NOTICE)。

这个文件夹里的字体是小米的 **MiSans**。

- `MiSansVF.woff2`：从本机已安装的 MiSansVF.ttf 转存成 WOFF2（只换容器，没改字形）。`styles.css` 里的 `@font-face` 用的就是它。
- `misans-b64.js`：同一个 WOFF2 的 base64 副本，只在你点「导出 HTML」时按需加载，用来把字体嵌进单文件 HTML。
- 字体家族：MiSans（小米科技），免费商用。依据《MiSans 字体知识产权许可协议》：
  - 在软件中注明使用了 MiSans 字体（首页页脚、导出页的品牌条已写「MiSans」）
  - 不得单独将字体软件或其组件再分发 / 出售；但用 MiSans 创作的作品（例如导出的演示）可以分发
  - 不得对字体做改编或二次开发
- 官方来源：https://hyperos.mi.com/font/zh/download/
- 许可协议 PDF：https://hyperos.mi.com/font-download/MiSans字体知识产权许可协议.pdf

如果你不想处理字体许可 / 文件太大：删掉这个目录。`styles.css` 会回退到系统字体（Microsoft YaHei）；HTML 导出会提示「未内嵌字体」，只写 font-family: MiSans（本机装有 MiSans 时仍会显示）。
