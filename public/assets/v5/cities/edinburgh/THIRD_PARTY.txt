# 授权范围与第三方署名 · Licensing and credits

| 使用对象 | 适用许可 |
| --- | --- |
| 原创代码与配套文档文字 | [MIT](LICENSE)。允许商用、修改和分发。复制全部或实质性部分时须保留版权与许可声明。 |
| 原创模型、场景设计、渲染图与影片 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)。包括使用脚本重建的本项目原创模型、文档中的[七幅街景](docs/gallery/)以及[短片《爱丁堡之花》](https://github.com/w1379/Edinburgh-Through-the-Lens/releases/tag/v1.0.0)。 |
| 编曲与录音 | [编曲脚本](sound/flowers.py)的程序代码适用 MIT。本片原创编曲与[最终混音](sound/Edinburgh%20-%20Film%20Mix.wav)适用 CC BY 4.0。项目不对传统曲调或第三方采样主张独占权利。 |
| 第三方数据与素材 | 适用下列各自的许可。项目许可不改变原有授权。 |

**上述 CC BY 4.0 作品允许转载、改编和商用，无需另行询问。** 分享时请[署名并链接来源与许可](README.md#许可与署名)，标明改动，保留已有的修改说明和适用的第三方署名。署名不得暗示原作者为你的使用背书。法律允许的例外与限制不受影响。详见[许可全文](LICENSES/CC-BY-4.0.txt)。

**English.** The [MIT License](LICENSE) covers original code and accompanying documentation text, including the code used to build scenes and perform the score. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) covers the project’s original models and scene designs (including those rebuilt from the scripts), renders, film, musical arrangement and final mix. You can share and adapt these works for any purpose, including commercial use, without contacting the creators. Follow the [credit example](README.en.md#licensing-and-credits), indicate changes and retain previous modification notices and applicable third-party credits. Attribution must not imply endorsement. Third-party licences and legal exceptions remain unaffected.

## 街道与地形

- [OpenStreetMap](https://www.openstreetmap.org/#map=18/55.95092/-3.19078) © OpenStreetMap contributors. [ODbL 1.0](https://www.openstreetmap.org/copyright) · [License text](https://opendatacommons.org/licenses/odbl/1-0/). [town.osm](survey/town.osm) 是 2026 年 12 月 12 日提取的街区数据，按 ODbL 1.0 提供。保留坐标、对象编号、线段关系、车站标识和建模所需标签，移除了编辑者账号和其他无关字段。
- Scottish Public Sector LiDAR, NT27SE, Phase 5, 0.5 m. [Scottish Remote Sensing Portal](https://remotesensingdata.gov.scot/about) · [DSM](https://srsp-open-data.s3.eu-west-2.amazonaws.com/lidar/phase-5/dsm/27700/gridded/NT27SE_50CM_DSM_PHASE5.tif) · [DTM](https://srsp-open-data.s3.eu-west-2.amazonaws.com/lidar/phase-5/dtm/27700/gridded/NT27SE_50CM_DTM_PHASE5.tif). Contains Scottish Government data © Crown copyright. Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). 两个 1800 × 1400 浮点数组为街区裁切，西侧补景单独重采样为一米间距。
- [OSTN15 conversion grid via PROJ](https://cdn.proj.org/uk_os_OSTN15_NTv2_OSGBtoETRS.tif). Contains OS data © Crown copyright and database right. [Grid metadata](https://cdn.proj.org/uk_os_README.txt) · [BSD 2-Clause](LICENSES/OSTN15-BSD-2-Clause.txt). © Copyright and database rights Ordnance Survey Limited 2016. All rights reserved.
- 取景参考来自 [@iangblack 的 Waverley Bridge 摄影](https://www.instagram.com/p/CxV4MAbIRqt/)。[建筑登记、地图、街景和实地照片](docs/survey.md) 供观察与校准使用。README 里的七张图片均为本项目三维渲染。店铺招牌与名称用于还原场景环境。

## 材质与字形

[Poly Haven](https://polyhaven.com/license) 的表面扫描与天空使用 CC0。每份素材的作者、来源、下载地址、字节数和 SHA-256 见[输入清单](manifests/materials.json)。材质下载器从原站获取文件。

[字库目录](materials/type/) 里的文件使用 SIL Open Font License 1.1。文件名为工程内部引用名，原字库版权与许可保存在对应的文本中。

| 字体 | 许可 |
| --- | --- |
| Pacifico | [Brush](materials/type/Brush-OFL.txt) |
| Cinzel | [Carved](materials/type/Carved-OFL.txt) |
| EB Garamond | [Roman](materials/type/Roman-OFL.txt) · [Italic](materials/type/Italic-OFL.txt) |
| Lato | [Light](materials/type/Light-OFL.txt) · [Sans](materials/type/Sans-OFL.txt) |
| Oswald | [Narrow](materials/type/Narrow-OFL.txt) |

## 配乐与影像

[影片和配乐说明](docs/film.md) 收录分镜、传统苏格兰舞曲 *The Flowers of Edinburgh* 的旋律来源及重新编配方式。器乐使用 Versilian Studios 的 [VCSL](https://github.com/sgossner/VCSL) 和 [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) 单音采样，均按 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 提供。环境声使用 [BigSoundBank](https://bigsoundbank.com/licenses.html) 的六条 CC0 录音，[清单](sound/location/) 含各录音的来源和摘要。

Blender、Cycles、FFmpeg、[BlenDLSS](https://github.com/ProdbyLGCY/BLENDLSS) 与 NVIDIA 组件独立提供。各依赖与第三方素材按各自条款使用。
