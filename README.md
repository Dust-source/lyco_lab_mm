# 斑衣蜡蝉观察站

静态网站，包含全球观察记录、环境图层、东亚随机森林相对评分、实验性图片识别和研究说明。

## GitHub Pages 部署

**此压缩包包含许可尚待确认的环境和预测图层，请先确认使用和再分发权限，再上传公开仓库。** GBIF 记录、Esri 在线底图和其他素材也需核对许可与署名，详见下方“公开部署前”。

确认许可后，将压缩包解压，把其中的 `index.html`、`app.js`、`style.css`、`assets`、`data`、`vendor` 和本 README 等文件上传到 GitHub 仓库根目录；不要把外层压缩包上传后直接作为站点。进入仓库 **Settings → Pages**，选择 **Deploy from a branch**，指定所使用的分支及 `/ (root)`，保存后等待 GitHub Pages 发布。仓库名及实际地址由 GitHub 决定；无需后端或构建命令。

修改页面时编辑本包的 `index.html`。部分动态文字在 `app.js`；修改文件并保存后需刷新网页。地图在线底图需要联网；移动设备相机通常需要 HTTPS 或本地受信任环境。

## 本地预览

解压后双击 `index.html` 可以打开，或在本目录运行 `python -m http.server 8000` 后访问 `http://localhost:8000`。请保持目录结构；地图组件、观察数据和简化底图保存在本地，英文优先使用系统自带的 Times New Roman。

## 重建数据

以下为原始项目的数据重建说明，本站点包不包含原始 GBIF CSV、`environment_raw` 压缩包或 `east_asia\rf_compact\final\random_forest_score.tif`。重建请在原始项目中操作，而不是在此部署包内运行；还需要 Python 的 numpy、rasterio 和 Pillow：

```powershell
python .\scripts\prepare_data.py
```

脚本在本网站的 `data` 目录写入结果，并在项目根目录生成 HTML 入口，不修改原始数据。全球气候栅格先由约 2.5 角分聚合到约 10 角分，再按 2015—2024 年计算月均值，形成最冷月平均日最低温、最暖月平均日最高温和年平均降水。海拔同样聚合到约 10 角分。环境点位值是对应粗网格的值，不是观察日期的天气；聚合后与东亚原始精细栅格并不完全相同。

观察数据保留合法经纬度，排除空坐标及 (0,0)，不去重或额外认定其有效性。原始记录可能存在坐标、鉴定和采样问题。地图按屏幕位置聚合；高缩放级别仍重叠时会列出记录链接。

本地底图及一级行政区图层分别根据 `environment_raw\boundaries\ne_10m_admin_0_countries.geojson` 和 `ne_10m_admin_1_states_provinces.geojson` 简化。地图支持深、浅两种外观；省、州等边界在地图放大到 4 级后显示。不同地区覆盖和名称可能不完整或过时，图层只供示意，不是最新官方行政区划或国土空间规划数据，也不适合导航或边界认定。可用 `python .\scripts\prepare_basemap.py` 和 `python .\scripts\prepare_admin1.py` 重建，需要 Shapely。

地图底图默认使用联网的 [Esri World Topographic Map](https://www.arcgis.com/home/item.html?id=30e5fe3149c34df1ba922e6f5bbf808f)，可切换到 [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) 或本地离线简图；瓦片不能加载的地方会显示原有离线简图。地形底图包含晕渲与水系，影像可展示实际地表覆盖，但并非实时画面或植被分类图。两种联网底图来自不同数据源，分辨率、拍摄日期与覆盖因地区而异；自带文字和边界不能单独更改。地形与影像瓦片由访问者浏览器直接向 Esri 请求，服务方可接收 IP、请求的地图区域等信息。联网底图受 Esri 主许可协议及其提供方条款约束，公开部署前应确认权限、署名、使用量和服务可用性；World Topographic Map 已进入维护期，计划 2029 年退役。

地图最高可放大至 19 级；底图在不同地区的实际清晰度和覆盖不同，放大不代表数据本身更精确。离线行政区边界经过简化，观察点可能存在坐标误差，不适合精确定位或边界认定。

中国地方分区图层在 7 级及以上、视野进入中国范围时按需加载，可单独开关。其数据不覆盖其他国家：大陆及部分澳门地区来自 [geoBoundaries CHN ADM3](https://www.geoboundaries.org/api/current/gbOpen/CHN/ADM3/)，台湾县市和乡镇来自 [TWN ADM1](https://www.geoboundaries.org/api/current/gbOpen/TWN/ADM1/) 和 [TWN ADM2](https://www.geoboundaries.org/api/current/gbOpen/TWN/ADM2/)，均为约 2017 年的 OpenStreetMap 数据。香港 18 区及澳门部分堂区使用 [Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html)及[澳门](https://download.geofabrik.de/asia/china/macau.html)提取的 OpenStreetMap 数据（2026-12-05 前后）；澳门嘉模堂区保留 2017 年数据。澳门路氹填海区是地理分区，不是堂区。图层在来源简化版基础上进一步简化，覆盖可能不完整、过时，且不同来源接缝可能不一致；不能作为官方行政区划或规划依据。

中文名来自边界原有中文、[GeoNames](https://www.geonames.org/)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）及 2026 年 OpenStreetMap。通过英文名、地理位置和中文名交叉匹配，无法核实中文名时显示边界数据原名，弹窗仍提示中文名未确认；名称与 2017 年边界的对应可能有误，不能用于行政区认定。名称对应表及其 GeoNames 或 OSM 编号保存在 `data\china-county-names.json`，供追溯与重新构建使用。重建名称表需安装 Shapely、pypinyin 和 opencc-python-reimplemented，以及 GeoNames 的 `CN.zip`、`TW.zip`、`alternateNamesV2.zip` 和使用 `scripts\extract_osm_admin_names.py` 从 Geofabrik OSM PBF 提取的 `china-osm-names.json`、`taiwan-osm-names.json`；将它们放在同一目录，执行 `python .\scripts\localize_china_counties.py <数据目录>`。重建边界时会按原始名称和编号读取现有对应表，匹配不到时不会猜测。

补充核对记录保存在 `data\china-county-reviewed.json`，每条保留原始名称、边界编号及适用的参考编号；构建边界时在自动名称表之后应用，并校验原名。大陆对照数据为 [geoBoundaries CHN ADM2](https://www.geoboundaries.org/api/current/gbOpen/CHN/ADM2/) 的历史县级轮廓及其[中文属性来源](https://github.com/justinelliotmeyers/-1_400-)；台湾对照数据为内政部国土测绘中心[乡镇市区界线 2025 年数据](https://data.gov.tw/dataset/7441)，经 [plotdb/pdmaptw](https://github.com/plotdb/pdmaptw) 转换为 GeoJSON，依据[政府资料开放授权条款第 1 版](https://data.gov.tw/license)。对照时综合原名、边界重叠和历史变化，不替换网站的边界。原始标签与位置冲突的记录保留待确认，点击可查看提示；部分历史名称已不再是现行区划名称。

地方分区数据 © OpenStreetMap 贡献者，采用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)，来源为 geoBoundaries 和 Geofabrik；geoBoundaries 台湾 ADM2 元数据另外标注 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)。修改后的数据以 `data\china-counties.js` 提供，保留来源和编号。重建需要 Shapely 和 osmium，并会从上述开放数据源下载数据：`python .\scripts\prepare_china_counties.py`。Geofabrik 使用最新版提取文件，重新构建的内容和日期可能不同；如果所选行政区关系不完整，脚本会报错，不会覆盖现有结果。

## 公开部署前

1. **先确认数据许可。** WorldClim 的条款限制数据再分发；本项目中栅格及衍生的网页图层能否公开发布需要向权利方确认。不要把当前生成的环境和预测图层直接上传到公开仓库，直到获得适用许可或使用确认可公开发布的替代数据。WorldClim 条款：<https://worldclim.org/about.html>。
2. GBIF 下载记录包含 CC BY、CC BY-NC 和 CC0。逐条记录保留许可、权利人及 GBIF 原始记录链接；公开发布前应核对数据集的署名、非商业使用及其他适用要求，并补充下载数据集引用信息。<https://www.gbif.org/terms>
3. 确认照片、地图底图和第三方 JavaScript 的使用条款；检查生成数据体积及 GitHub Pages 的当前限制。网站图片包含 Cbaile19 和 BagInABag 的 CC0 图片、Rhododendrites 的 CC BY-SA 4.0 图片及 USGS 公共领域图片；作者、来源、许可和缩放裁切说明见图片展示页。底图来源为 Natural Earth，Leaflet 许可文件保存在 `vendor\leaflet\LICENSE`。
4. 确认上述条件后，将本站内容发布到 GitHub Pages。使用相对路径，支持仓库子路径，无需后端。

## 图片识别

现有随机森林是空间环境模型，不能识别照片。图片页面使用 [micposso/spotted-lanterfly-reco](https://huggingface.co/micposso/spotted-lanterfly-reco)（作者声明 MIT，许可说明在 `data\image-model-LICENSE.txt`）六分类模型，及 [TensorFlow.js 4.22.0](https://github.com/tensorflow/tfjs)（Apache 2.0，许可证在 `vendor\tensorflow\LICENSE`）在浏览器本地推理，不上传图片。原始模型和权重被打包为 `data\image-model.js`，以支持直接双击 HTML 打开；相同资料可以通过 `python .\scripts\prepare_image_model.py` 从固定版本下载并验证 SHA-256 后重建。

画面中央裁剪成 224×224，依模型原用的 Teachable Machine 预处理。斑衣蜡蝉相关四类的分数之和只是模型输出，不是经过校准的真实概率。模型没有未知类别，作者未提供独立评估数据；初步检查时空白图片也被分到斑衣蜡蝉卵块，不能据此认定物种或采取处理措施。该功能仅供探索；公开使用前需要收集独立的、有代表性的样本评估误判、漏判和校准情况。
