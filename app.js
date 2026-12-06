"use strict";

const $ = (selector) => document.querySelector(selector);
const topics = {
  looks: {
    title: "斑点，是它的名片。",
    body: "斑衣蜡蝉是蜡蝉科昆虫。成虫的前翅呈灰褐色并带有黑色斑点；后翅展开时可见红、黑、白色区域。若虫与成虫的外形不同，不能只凭颜色判断。",
    fact: "观察提示：拍摄清晰的整体、翅膀和身体照片，更有助于人工辨认。"
  },
  life: {
    title: "一生有不同的模样。",
    body: "斑衣蜡蝉经历卵、若虫和成虫等阶段。它以吸食植物汁液为生，季节变化与其生活史密切相关。",
    fact: "生态问题：冬季条件如何影响越冬与之后的种群分布？需要野外调查或实验验证。"
  },
  hosts: {
    title: "昆虫与植物的关系。",
    body: "斑衣蜡蝉可以利用多种植物，例如臭椿和葡萄。但不同植物支持其生长和繁殖的能力可能不同。",
    fact: "环境适宜并不代表一定能够定殖：寄主是否存在也很重要。"
  },
  invasion: {
    title: "入侵，要看所在地区。",
    body: "斑衣蜡蝉在中国有原生分布，在韩国等地区被作为外来入侵物种研究。它取食植物时排出的蜜露可能促进煤污病等真菌生长。",
    fact: "物种出现、成功定殖与造成危害是不同问题，不能仅凭模型推断。"
  }
};

function showTopic(name) {
  const topic = topics[name];
  if (!topic) return;
  const content = $("#topic-content");
  content.replaceChildren();
  for (const [tag, text, cls] of [["h3", topic.title, ""], ["p", topic.body, ""], ["p", topic.fact, "fact"]]) {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = cls;
    content.append(node);
  }
  document.querySelectorAll("[data-topic]").forEach((button) => {
    const selected = button.dataset.topic === name;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-selected", String(selected));
  });
}
document.querySelectorAll("[data-topic]").forEach((button) => button.addEventListener("click", () => showTopic(button.dataset.topic)));
showTopic("looks");

const galleryImages = [
  {
    src: "./assets/lanternfly.jpg",
    alt: "斑衣蜡蝉成虫，灰褐色前翅上布有黑色斑点",
    label: "成虫",
    title: "斑点，是它的名片。",
    description: "灰褐色前翅与黑色斑点",
    author: "Cbaile19",
    source: "https://commons.wikimedia.org/wiki/File:Spotted_Lanternfly_(Lycorma_delicatula)_adult_in_Pittsburgh,_2022-07-23,_01.jpg",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    src: "./assets/nymph.jpg",
    alt: "黑色身体带白点的斑衣蜡蝉早期若虫",
    label: "早期若虫",
    title: "小时候，另一种模样。",
    description: "深色身体上点缀着白斑",
    author: "Rhododendrites",
    source: "https://commons.wikimedia.org/wiki/File:Spotted_lanternfly_nymph_(30321).jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  {
    src: "./assets/nymph-late.jpg",
    alt: "红黑相间、带有白色斑点的斑衣蜡蝉四龄若虫",
    label: "四龄若虫",
    title: "颜色，随成长而变化。",
    description: "四龄若虫呈现红、黑、白色",
    author: "BagInABag",
    source: "https://commons.wikimedia.org/wiki/File:Lanternfly_Nymph.jpg",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    src: "./assets/wing-detail.jpg",
    alt: "斑衣蜡蝉翅膀的细密纹理特写",
    label: "翅膀细节",
    title: "靠近一点，看见纹理。",
    description: "翅脉与斑纹的微观细节",
    author: "USGS Bee Inventory and Monitoring Lab",
    source: "https://commons.wikimedia.org/wiki/File:Spotted_lanternfly,_wing_detail_2017-06-08-18.04_(35006929440).jpg",
    license: "公共领域",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/"
  }
];
let galleryIndex = 0;
function showGalleryImage(index) {
  galleryIndex = (index + galleryImages.length) % galleryImages.length;
  const image = galleryImages[galleryIndex];
  const element = $("#gallery-image");
  element.src = image.src;
  element.alt = image.alt;
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && element.animate) {
    element.animate([{ opacity: 0.65, transform: "scale(1.025)" }, { opacity: 1, transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
  }
  $("#gallery-number").textContent = `${String(galleryIndex + 1).padStart(2, "0")} / 04`;
  $("#gallery-label").textContent = image.label;
  $("#gallery-title").textContent = image.title;
  $("#gallery-description").textContent = image.description;
  document.querySelectorAll("[data-image]").forEach((button) => {
    const selected = Number(button.dataset.image) === galleryIndex;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  const credit = $("#gallery-credit");
  credit.replaceChildren(document.createTextNode("图片："));
  const source = document.createElement("a");
  source.href = image.source;
  source.target = "_blank";
  source.rel = "noopener";
  source.textContent = image.author;
  const license = document.createElement("a");
  license.href = image.licenseUrl;
  license.target = "_blank";
  license.rel = "noopener";
  license.textContent = image.license;
  credit.append(source, document.createTextNode(" / "), license, document.createTextNode(" · 显示时经缩放或裁切"));
}
document.querySelectorAll("[data-image]").forEach((button) => button.addEventListener("click", () => showGalleryImage(Number(button.dataset.image))));
$("#gallery-prev").addEventListener("click", () => showGalleryImage(galleryIndex - 1));
$("#gallery-next").addEventListener("click", () => showGalleryImage(galleryIndex + 1));
showGalleryImage(0);

let mapInitialized = false;
function navigate() {
  const requested = location.hash.slice(1) || "home";
  const page = ["home", "species", "map", "identify", "research"].includes(requested) ? requested : "home";
  document.querySelectorAll(".page").forEach((element) => { element.hidden = element.id !== page; });
  document.querySelectorAll("[data-page]").forEach((element) => {
    const active = element.dataset.page === page;
    element.classList.toggle("active", active);
    if (active) element.setAttribute("aria-current", "page");
    else element.removeAttribute("aria-current");
  });
  window.scrollTo(0, 0);
  if (page === "map") {
    if (!mapInitialized) {
      mapInitialized = true;
      initMap();
    } else if (window.ecologyMap) {
      window.setTimeout(() => window.ecologyMap.invalidateSize(), 50);
    }
  }
}
window.addEventListener("hashchange", navigate);

let photoUrl = null;
let photoRevision = 0;
let imageModelLoad = null;
const imageClassNames = ["斑衣蜡蝉成虫", "其他昆虫", "人", "斑衣蜡蝉晚期若虫", "斑衣蜡蝉早期若虫", "斑衣蜡蝉卵块"];

function loadImageScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error(`无法加载 ${src}`));
    };
    document.head.append(script);
  });
}

function loadImageModel() {
  if (!imageModelLoad) {
    imageModelLoad = (async () => {
      if (!window.tf) await loadImageScript("./vendor/tensorflow/tf.min.js");
      if (!window.lycoImageModel) await loadImageScript("./data/image-model.js");
      const data = window.lycoImageModel;
      const expectedLabels = ["Adult Spotted lanternfly", "Other Insects", "People", "Nymph Late Stage Spotted Lanternfly", "Nymph Early Stage Spotted Lanterfly", "Egg Mass Spotted Lanternfly"];
      if (!data || JSON.stringify(data.metadata.labels) !== JSON.stringify(expectedLabels) || data.metadata.imageSize !== 224) {
        throw new Error("模型类别信息不匹配");
      }
      const binary = atob(data.weightData);
      const weights = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) weights[i] = binary.charCodeAt(i);
      await window.tf.ready();
      const model = await window.tf.loadLayersModel({
        load: async () => ({
          modelTopology: data.modelTopology,
          format: data.format,
          generatedBy: data.generatedBy,
          convertedBy: data.convertedBy,
          weightSpecs: data.weightSpecs,
          weightData: weights.buffer
        })
      });
      delete window.lycoImageModel;
      return model;
    })().catch((error) => {
      imageModelLoad = null;
      throw error;
    });
  }
  return imageModelLoad;
}

function clearPhoto() {
  photoRevision++;
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = null;
  $("#photo-preview").hidden = true;
  $("#photo-preview").removeAttribute("src");
  $("#clear-photo").hidden = true;
  $("#photo-upload").value = "";
  $("#photo-camera").value = "";
  $("#photo-result").hidden = true;
  $("#photo-status").textContent = "图片仅在浏览器本地处理，不会上传。";
}

async function previewPhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  const revision = ++photoRevision;
  $("#photo-result").hidden = true;
  $("#photo-upload").value = "";
  $("#photo-camera").value = "";
  if (!file.type.startsWith("image/") || file.size > 20 * 1024 * 1024) {
    clearPhoto();
    $("#photo-status").textContent = "请选择不超过 20 MB 的图片文件。";
    return;
  }
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = URL.createObjectURL(file);
  $("#photo-preview").src = photoUrl;
  $("#photo-preview").hidden = false;
  $("#clear-photo").hidden = false;
  $("#photo-status").textContent = "正在本地加载模型并分析图片，请稍候…";
  try {
    const image = new Image();
    image.src = photoUrl;
    await image.decode();
    const model = await loadImageModel();
    if (revision !== photoRevision) return;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 224;
    const scale = 224 / Math.min(image.naturalWidth, image.naturalHeight);
    const width = Math.ceil(image.naturalWidth * scale);
    const height = Math.ceil(image.naturalHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("浏览器无法读取图片");
    context.drawImage(image, -Math.floor((width - 224) / 2), -Math.floor((height - 224) / 2), width, height);
    const prediction = window.tf.tidy(() => {
      const input = window.tf.browser.fromPixels(canvas).toFloat().div(127).sub(1).expandDims(0);
      const output = model.predict(input);
      if (Array.isArray(output)) throw new Error("模型输出格式不正确");
      return output;
    });
    let scores;
    try {
      scores = Array.from(await prediction.data());
    } finally {
      prediction.dispose();
    }
    if (revision !== photoRevision) return;
    if (scores.length !== imageClassNames.length || scores.some((score) => !Number.isFinite(score) || score < 0 || score > 1)) {
      throw new Error("模型输出数据无效");
    }
    const total = scores[0] + scores[3] + scores[4] + scores[5];
    $("#photo-score").textContent = `${(total * 100).toFixed(1)}%`;
    const ranked = scores.map((score, index) => ({ score, name: imageClassNames[index] })).sort((a, b) => b.score - a.score);
    $("#photo-top").textContent = `本次最高类别：${ranked[0].name}（${(ranked[0].score * 100).toFixed(1)}%）`;
    const classes = $("#photo-classes");
    classes.replaceChildren();
    for (const { score, name } of ranked) {
      const row = document.createElement("div");
      row.className = "photo-class";
      const label = document.createElement("span");
      label.textContent = name;
      const value = document.createElement("span");
      value.textContent = `${(score * 100).toFixed(1)}%`;
      const track = document.createElement("div");
      track.className = "photo-class-track";
      const bar = document.createElement("div");
      bar.style.width = `${score * 100}%`;
      track.append(bar);
      row.append(label, value, track);
      classes.append(row);
    }
    $("#photo-result").hidden = false;
    $("#photo-status").textContent = "分析完成。图片未上传，请结合人工核实。";
  } catch (error) {
    if (revision !== photoRevision) return;
    $("#photo-status").textContent = "图片识别失败，请确认图片可打开且模型文件完整，再重新选择图片。";
    console.error("图片识别失败", error);
  }
}
$("#photo-upload").addEventListener("change", previewPhoto);
$("#photo-camera").addEventListener("change", previewPhoto);
$("#clear-photo").addEventListener("click", clearPhoto);

const layers = {
  cold: { label: "最冷月平均日最低温 · °C", low: "≤ −30", high: "≥ 25", colors: "#19446d, #559aa8, #f2db98, #d16343" },
  warm: { label: "最暖月平均日最高温 · °C", low: "≤ 0", high: "≥ 40", colors: "#19446d, #559aa8, #f2db98, #d16343" },
  rain: { label: "年平均降水量 · 毫米/年", low: "0", high: "≥ 3000", colors: "#e8d6a2, #86b591, #368581, #1d4270" },
  elevation: { label: "海拔 · 米", low: "≤ 0", high: "≥ 4000", colors: "#e7dcb3, #99b78e, #85755b, #f4f1e5" },
  prediction: { label: "东亚模型相对评分（非概率）", low: "0", high: "1", colors: "#2c687b, #6fa892, #efd57a, #bb4336" }
};

function setLegend(key, predictionOn) {
  const legend = $("#legend");
  legend.replaceChildren();
  const keys = [key, predictionOn ? "prediction" : ""].filter(Boolean);
  legend.hidden = !keys.length;
  keys.forEach((name) => {
    const item = layers[name];
    const title = document.createElement("div");
    title.textContent = item.label;
    const gradient = document.createElement("div");
    gradient.className = "legend-gradient";
    gradient.style.background = `linear-gradient(to right, ${item.colors})`;
    const ends = document.createElement("div");
    ends.className = "legend-ends";
    for (const label of [item.low, item.high]) {
      const span = document.createElement("span");
      span.textContent = label;
      ends.append(span);
    }
    legend.append(title, gradient, ends);
  });
  if (keys.length) {
    const note = document.createElement("p");
    note.className = "legend-note";
    note.textContent = keys.length > 1
      ? "图层半透明叠加时颜色会混合；比较颜色请单独显示图层。"
      : "图层半透明，底图颜色会影响显示效果。";
    legend.append(note);
  }
}

function popupLine(container, label, value) {
  const line = document.createElement("div");
  line.textContent = `${label}：${value || "未知"}`;
  container.append(line);
}
function makeRecordPopup(row) {
  const div = document.createElement("div");
  div.className = "map-popup";
  const title = document.createElement("strong");
  title.textContent = "GBIF 观察记录";
  div.append(title);
  popupLine(div, "地区代码", row[3]);
  popupLine(div, "观察日期", row[4] || row[2]);
  popupLine(div, "坐标", `${row[0].toFixed(4)}, ${row[1].toFixed(4)}`);
  popupLine(div, "许可", row[6]);
  popupLine(div, "权利人", row[7]);
  const note = document.createElement("p");
  note.className = "muted";
  note.textContent = "下列环境值为约 10 角分格网平均，不是观察当天的天气；可能因海岸或缺失值不可用。";
  div.append(note);
  const vals = [
    ["最冷月平均日最低温", row[9], "°C"],
    ["最暖月平均日最高温", row[10], "°C"],
    ["年平均降水", row[11], "毫米/年"],
    ["海拔", row[12], "米"]
  ];
  vals.forEach(([label, value, unit]) => popupLine(div, label, value === null ? "无数据" : `${value} ${unit}`));
  const warning = document.createElement("p");
  warning.className = "muted";
  warning.textContent = "记录未逐条实地核实；质量标记：" + (row[8] || "无");
  div.append(warning);
  if (/^\d+$/.test(row[5])) {
    const link = document.createElement("a");
    link.href = `https://www.gbif.org/occurrence/${row[5]}`;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "查看 GBIF 原始记录 ↗";
    div.append(link);
  }
  return div;
}

async function initMap() {
  if (!window.L) {
    $("#map-error").hidden = false;
    $("#map-error").textContent = "地图组件加载失败，请检查网络连接后刷新。";
    return;
  }
  const map = L.map("map-canvas", { minZoom: 2, maxZoom: 19, worldCopyJump: false, maxBounds: [[-85.05, -180], [85.05, 180]], maxBoundsViscosity: 1 }).setView([30, 110], 2);
  window.ecologyMap = map;
  map.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>（简化示意）');
  map.attributionControl.addAttribution('地方分区：<a href="https://www.geoboundaries.org/" target="_blank" rel="noopener">geoBoundaries</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap 贡献者</a>（<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>）');
  map.attributionControl.addAttribution('中文地名：<a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a>（<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>）');
  map.attributionControl.addAttribution('地名核对：<a href="https://data.gov.tw/dataset/7441" target="_blank" rel="noopener">台湾乡镇市区界线</a>（<a href="https://data.gov.tw/license" target="_blank" rel="noopener">政府资料开放授权条款第 1 版</a>）');
  L.control.scale({ position: "bottomright", imperial: false }).addTo(map);
  const palettes = {
    dark: {
      land: { color: "#627d74", weight: 0.6, fillColor: "#253b37", fillOpacity: 1 },
      borders: { color: "#aec7b9", weight: 0.7, opacity: 0.52, fill: false },
      admin: { color: "#a9c5b7", weight: 0.8, opacity: 0.63, fillColor: "#4b7869", fillOpacity: 0.001 },
      county: { color: "#b1d6c3", weight: 0.8, opacity: 0.68, fillColor: "#4b7869", fillOpacity: 0.001 },
      grid: { color: "#a8c0b9", weight: 0.6, opacity: 0.22, dashArray: "3 10" }
    },
    light: {
      land: { color: "#bfcdbd", weight: 0.6, fillColor: "#f0efe5", fillOpacity: 1 },
      borders: { color: "#758c80", weight: 0.7, opacity: 0.55, fill: false },
      admin: { color: "#648478", weight: 0.8, opacity: 0.75, fillColor: "#4b7869", fillOpacity: 0.001 },
      county: { color: "#749a89", weight: 0.8, opacity: 0.8, fillColor: "#4b7869", fillOpacity: 0.001 },
      grid: { color: "#68867b", weight: 0.6, opacity: 0.2, dashArray: "3 10" }
    }
  };
  let landLayer = null;
  let borderLayer = null;
  let gridLayer = null;
  if (!window.lycoBasemap || !Array.isArray(window.lycoBasemap.features)) {
    $("#map-error").hidden = false;
    $("#map-error").textContent = "本地底图加载失败，请检查网站数据文件是否完整。";
  } else {
    for (const [name, zIndex] of [["land", 200], ["grid", 210], ["borders", 420], ["labels", 430]]) {
      const pane = map.createPane(name);
      pane.style.zIndex = zIndex;
      pane.style.pointerEvents = "none";
    }
    landLayer = L.geoJSON(window.lycoBasemap, {
      pane: "land",
      interactive: false,
      style: palettes.dark.land
    }).addTo(map);
    borderLayer = L.geoJSON(window.lycoBasemap, {
      pane: "borders",
      interactive: false,
      style: palettes.dark.borders
    }).addTo(map);
    gridLayer = L.featureGroup();
    for (let lon = -150; lon <= 150; lon += 30) {
      L.polyline([[-85, lon], [85, lon]], { ...palettes.dark.grid, pane: "grid", interactive: false }).addTo(gridLayer);
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      L.polyline([[lat, -180], [lat, 180]], { ...palettes.dark.grid, pane: "grid", interactive: false }).addTo(gridLayer);
    }
    function updateGrid() {
      if (map.getZoom() <= 3 && !map.hasLayer(gridLayer)) gridLayer.addTo(map);
      if (map.getZoom() > 3 && map.hasLayer(gridLayer)) map.removeLayer(gridLayer);
    }
    map.on("zoomend", updateGrid);
    updateGrid();
    const labels = L.layerGroup().addTo(map);
    function renderLabels() {
      labels.clearLayers();
      const occupied = new Set();
      const bounds = map.getBounds();
      const rankLimit = map.getZoom() <= 2 ? 2 : map.getZoom() <= 4 ? 3 : 6;
      const ordered = [...window.lycoBasemap.features].sort((a, b) => (a.properties.rank || 99) - (b.properties.rank || 99));
      for (const feature of ordered) {
        const { name, labelX, labelY, rank } = feature.properties;
        if (!name || !Number.isFinite(labelX) || !Number.isFinite(labelY) || !rank || rank > rankLimit || Math.abs(labelY) > 85 || !bounds.contains([labelY, labelX])) continue;
        const point = map.latLngToContainerPoint([labelY, labelX]);
        const key = `${Math.floor(point.x / 110)},${Math.floor(point.y / 34)}`;
        if (occupied.has(key)) continue;
        occupied.add(key);
        const text = document.createElement("span");
        text.textContent = name;
        const icon = L.divIcon({ className: "country-label", html: text, iconSize: [110, 20], iconAnchor: [55, 10] });
        L.marker([labelY, labelX], { icon, pane: "labels", interactive: false }).addTo(labels);
      }
    }
    map.on("moveend zoomend", renderLabels);
    renderLabels();
  }
  const adminPane = map.createPane("admin");
  adminPane.style.zIndex = 425;
  const countyPane = map.createPane("counties");
  countyPane.style.zIndex = 426;
  const countyLabelPane = map.createPane("county-labels");
  countyLabelPane.style.zIndex = 436;
  countyLabelPane.style.pointerEvents = "none";
  const occurrencePane = map.createPane("occurrences");
  occurrencePane.style.zIndex = 610;
  const adminLabelPane = map.createPane("admin-labels");
  adminLabelPane.style.zIndex = 435;
  adminLabelPane.style.pointerEvents = "none";
  const adminRenderer = L.canvas({ pane: "admin", padding: 0.3 });
  const adminLabels = L.layerGroup().addTo(map);
  const basemapPane = map.createPane("basemap-tiles");
  basemapPane.style.zIndex = 220;
  basemapPane.style.pointerEvents = "none";
  const basemapStatus = $("#basemap-status");
  const onlineBasemaps = {
    terrain: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", {
      pane: "basemap-tiles",
      noWrap: true,
      maxZoom: 19,
      attribution: '地形：<a href="https://www.arcgis.com/home/item.html?id=30e5fe3149c34df1ba922e6f5bbf808f" target="_blank" rel="noopener">Esri World Topographic Map</a>；Sources: Esri, HERE, Garmin, Intermap, increment P Corp., GEBCO, USGS, FAO, NPS, NRCAN, GeoBase, IGN, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), © OpenStreetMap contributors, GIS User Community'
    }),
    imagery: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      pane: "basemap-tiles",
      noWrap: true,
      maxZoom: 19,
      attribution: '影像：<a href="https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9" target="_blank" rel="noopener">Esri World Imagery</a>；Source: Esri, Vantor, Earthstar Geographics, GIS User Community'
    })
  };
  let activeBasemap = null;
  for (const [name, layer] of Object.entries(onlineBasemaps)) {
    let failed = false;
    layer.on("loading", () => {
      failed = false;
      if (activeBasemap === layer) basemapStatus.textContent = "正在加载联网底图…";
    });
    layer.on("tileerror", () => {
      failed = true;
      if (activeBasemap === layer) basemapStatus.textContent = "部分底图加载失败，空白处显示离线简图；请检查网络。";
    });
    layer.on("load", () => {
      if (activeBasemap !== layer) return;
      basemapStatus.textContent = failed ? "部分底图加载失败，空白处显示离线简图；请检查网络。" :
        name === "terrain" ? "地形晕渲与水系来自联网底图。" : "卫星及航空影像来自联网底图，影像时间因地区而异。";
    });
  }
  function updateBasemap() {
    if (activeBasemap) map.removeLayer(activeBasemap);
    activeBasemap = onlineBasemaps[$("#map-base").value] || null;
    if (activeBasemap) {
      basemapStatus.textContent = "正在加载联网底图…";
      activeBasemap.addTo(map);
    } else {
      basemapStatus.textContent = "正在使用本地离线简图。";
    }
  }
  $("#map-base").addEventListener("change", updateBasemap);
  updateBasemap();
  let adminLayer = null;
  let adminLoad = null;
  let sortedAdminFeatures = [];

  function loadAdminData() {
    if (window.lycoAdmin1) return Promise.resolve(window.lycoAdmin1);
    if (!adminLoad) {
      adminLoad = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "./data/admin1.js";
        script.onload = () => {
          if (window.lycoAdmin1 && Array.isArray(window.lycoAdmin1.features)) resolve(window.lycoAdmin1);
          else reject(new Error("Administrative data are invalid"));
        };
        script.onerror = () => reject(new Error("Administrative data could not be loaded"));
        document.head.append(script);
      }).catch((error) => {
        adminLoad = null;
        throw error;
      });
    }
    return adminLoad;
  }

  function adminPopup(feature) {
    const props = feature.properties;
    const div = document.createElement("div");
    div.className = "map-popup";
    const title = document.createElement("strong");
    title.textContent = props.name || "行政区";
    div.append(title);
    if (props.original && props.original !== props.name) popupLine(div, "原始名称", props.original);
    popupLine(div, "所属地区（原始名称）", props.region);
    if (props.type) popupLine(div, "行政区类型（原始名称）", props.type);
    popupLine(div, "行政区代码", props.code);
    const note = document.createElement("p");
    note.className = "muted";
    note.textContent = "Natural Earth 一级行政区，数据经简化，名称和范围可能不完整或过时；不用于边界认定或规划。";
    div.append(note);
    return div;
  }

  function renderAdminLabels() {
    adminLabels.clearLayers();
    if (!$("#show-admin").checked || map.getZoom() < 4 || !adminLayer || !map.hasLayer(adminLayer)) return;
    const occupied = new Set();
    const bounds = map.getBounds();
    for (const feature of sortedAdminFeatures) {
      const { name, lat, lon } = feature.properties;
      if (!name || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 85 || !bounds.contains([lat, lon])) continue;
      const point = map.latLngToContainerPoint([lat, lon]);
      const key = `${Math.floor(point.x / 110)},${Math.floor(point.y / 40)}`;
      if (occupied.has(key)) continue;
      occupied.add(key);
      const text = document.createElement("span");
      text.textContent = name;
      const icon = L.divIcon({ className: "admin-label", html: text, iconSize: [110, 20], iconAnchor: [55, 10] });
      L.marker([lat, lon], { icon, pane: "admin-labels", interactive: false }).addTo(adminLabels);
    }
  }

  async function updateAdminLayer() {
    const enabled = $("#show-admin").checked;
    if (!enabled || map.getZoom() < 4) {
      if (adminLayer && map.hasLayer(adminLayer)) map.removeLayer(adminLayer);
      adminLabels.clearLayers();
      $("#admin-status").textContent = enabled ? "放大至 4 级后显示省、州等边界" : "行政区图层已关闭";
      return;
    }
    $("#admin-status").textContent = "正在加载行政区数据…";
    try {
      const data = await loadAdminData();
      if (!adminLayer) {
        sortedAdminFeatures = [...data.features].sort((a, b) => (a.properties.rank ?? 99) - (b.properties.rank ?? 99));
        adminLayer = L.geoJSON(data, {
          pane: "admin",
          renderer: adminRenderer,
          style: palettes[$("#map-theme").value].admin,
          onEachFeature: (feature, layer) => layer.bindPopup(() => adminPopup(feature))
        });
      }
      if (!$("#show-admin").checked || map.getZoom() < 4) return;
      if (!map.hasLayer(adminLayer)) adminLayer.addTo(map);
      $("#admin-status").textContent = "显示省、州等边界；点击区域查看信息";
      renderAdminLabels();
    } catch (error) {
      $("#admin-status").textContent = "行政区图层加载失败，请检查数据文件";
      console.error("加载行政区失败", error);
    }
  }
  $("#show-admin").addEventListener("change", updateAdminLayer);
  map.on("zoomend", updateAdminLayer);
  map.on("moveend", renderAdminLabels);
  updateAdminLayer();

  const countyRenderer = L.canvas({ pane: "counties", padding: 0.2 });
  const countyLabels = L.layerGroup().addTo(map);
  let countyLayer = null;
  let countyLoad = null;

  function loadCountyData() {
    if (window.lycoChinaCounties) return Promise.resolve(window.lycoChinaCounties);
    if (!countyLoad) {
      countyLoad = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "./data/china-counties.js";
        script.onload = () => {
          if (window.lycoChinaCounties && Array.isArray(window.lycoChinaCounties.features)) resolve(window.lycoChinaCounties);
          else reject(new Error("County data are invalid"));
        };
        script.onerror = () => reject(new Error("County data could not be loaded"));
        document.head.append(script);
      }).catch((error) => {
        countyLoad = null;
        throw error;
      });
    }
    return countyLoad;
  }

  function countyPopup(feature) {
    const props = feature.properties;
    const div = document.createElement("div");
    div.className = "map-popup";
    const title = document.createElement("strong");
    title.textContent = props.nameSource === "未确认" ? props.originalName : props.name;
    div.append(title);
    popupLine(div, "地区", props.region);
    if (props.nameSource === "未确认") popupLine(div, "名称提示", "显示边界数据原始名称，中文名未确认");
    else if (props.originalName && props.originalName !== props.name) popupLine(div, "边界数据原名", props.originalName);
    if (props.nameSource) popupLine(div, "中文名来源", props.nameSource);
    if (props.nameNote) popupLine(div, "核对提示", props.nameNote);
    popupLine(div, "来源", props.source);
    popupLine(div, "数据编号", props.id);
    const note = document.createElement("p");
    note.className = "muted";
    note.textContent = "中文名由地名与位置匹配，个别名称待确认；地方分区可能不完整或过时，经简化后仅供示意。";
    div.append(note);
    return div;
  }

  async function updateCountyLayer() {
    const enabled = $("#show-counties").checked;
    const zoom = map.getZoom();
    const bounds = map.getBounds();
    const chinaArea = L.latLngBounds([17, 73], [54, 135]);
    if (!enabled || zoom < 7 || !bounds.intersects(chinaArea)) {
      if (countyLayer) {
        map.removeLayer(countyLayer);
        countyLayer = null;
      }
      countyLabels.clearLayers();
      $("#county-status").textContent = !enabled ? "地方分区图层已关闭" : zoom < 7 ? "放大至 7 级后显示" : "移动到中国区域查看";
      return;
    }
    $("#county-status").textContent = "正在加载地方分区…";
    try {
      const data = await loadCountyData();
      if (!$("#show-counties").checked || map.getZoom() < 7 || !map.getBounds().intersects(chinaArea)) return;
      const visibleBounds = map.getBounds().pad(0.1);
      const currentBounds = map.getBounds();
      const visible = data.features.filter((feature) => {
        const [west, south, east, north] = feature.properties.bounds;
        return visibleBounds.intersects([[south, west], [north, east]]);
      });
      if (countyLayer) map.removeLayer(countyLayer);
      countyLayer = L.geoJSON({ type: "FeatureCollection", features: visible }, {
        pane: "counties",
        renderer: countyRenderer,
        style: palettes[$("#map-theme").value].county,
        onEachFeature: (feature, layer) => layer.bindPopup(() => countyPopup(feature))
      }).addTo(map);
      countyLabels.clearLayers();
      const occupied = new Set();
      for (const feature of visible) {
        const { name, originalName, nameSource, lat, lon } = feature.properties;
        if (!currentBounds.contains([lat, lon])) continue;
        const point = map.latLngToContainerPoint([lat, lon]);
        const key = `${Math.floor(point.x / 110)},${Math.floor(point.y / 35)}`;
        if (occupied.has(key)) continue;
        occupied.add(key);
        const text = document.createElement("span");
        text.textContent = nameSource === "未确认" ? originalName : name;
        const icon = L.divIcon({ className: "admin-label county-label", html: text, iconSize: [110, 20], iconAnchor: [55, 10] });
        L.marker([lat, lon], { icon, pane: "county-labels", interactive: false }).addTo(countyLabels);
      }
      $("#county-status").textContent = visible.length ? "显示地方分区；点击区域查看信息" : "此范围暂无地方分区数据";
    } catch (error) {
      $("#county-status").textContent = "地方分区加载失败，请检查数据文件";
      console.error("加载地方分区失败", error);
    }
  }
  $("#show-counties").addEventListener("change", updateCountyLayer);
  map.on("moveend", updateCountyLayer);
  updateCountyLayer();

  function applyMapTheme() {
    const theme = $("#map-theme").value;
    const palette = palettes[theme];
    $("#map-canvas").dataset.mapTheme = theme;
    if (landLayer) landLayer.setStyle(palette.land);
    if (borderLayer) borderLayer.setStyle(palette.borders);
    if (gridLayer) gridLayer.setStyle(palette.grid);
    if (adminLayer) adminLayer.setStyle(palette.admin);
    if (countyLayer) countyLayer.setStyle(palette.county);
  }
  $("#map-theme").addEventListener("change", applyMapTheme);
  applyMapTheme();

  function updateCoordinates() {
    const center = map.getCenter();
    function coordinate(value, positive, negative) {
      const degrees = Math.abs(value).toFixed(1);
      return `${degrees}°${degrees === "0.0" ? "" : ` ${value >= 0 ? positive : negative}`}`;
    }
    const lat = coordinate(center.lat, "N", "S");
    const lon = coordinate(center.lng, "E", "W");
    $("#map-coordinates").textContent = `${lat}  /  ${lon}`;
  }
  map.on("moveend", updateCoordinates);
  updateCoordinates();

  const extent = [[-85.05112878, -180], [85.05112878, 180]];
  const overlays = {};
  Object.keys(layers).forEach((key) => {
    overlays[key] = L.imageOverlay(`./data/${key}.png`, extent, { opacity: key === "prediction" ? 0.78 : 0.7, interactive: false });
    overlays[key].on("error", () => {
      $("#map-error").hidden = false;
      $("#map-error").textContent = `图层 ${layers[key].label} 加载失败，请检查数据是否已生成。`;
    });
  });
  const markers = L.layerGroup().addTo(map);
  function updateOverlays() {
    Object.values(overlays).forEach((overlay) => map.removeLayer(overlay));
    const env = $("#environment-layer").value;
    if (env) overlays[env].addTo(map);
    const prediction = $("#show-prediction").checked;
    if (prediction) overlays.prediction.addTo(map);
    setLegend(env, prediction);
  }
  $("#environment-layer").addEventListener("change", updateOverlays);
  $("#show-prediction").addEventListener("change", updateOverlays);
  $("#reset-map").addEventListener("click", () => map.setView([30, 110], 2));
  let rows;
  try {
    if (location.protocol === "file:") {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "./data/occurrences.js";
        script.onload = resolve;
        script.onerror = () => reject(new Error("Local observation data could not be loaded"));
        document.head.append(script);
      });
      rows = window.lycoOccurrences;
      if (!Array.isArray(rows)) throw new Error("Local observation data are invalid");
    } else {
      const response = await fetch("./data/occurrences.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      rows = await response.json();
    }
  } catch (error) {
    $("#map-count").textContent = "观察记录加载失败";
    $("#map-error").hidden = false;
    $("#map-error").textContent = "无法加载观察记录，请检查网站数据文件是否完整。";
    console.error("加载观察记录失败", error);
    return;
  }
  const years = [...new Set(rows.map((row) => row[2]).filter((year) => year !== null))].sort((a, b) => b - a);
  const countries = [...new Set(rows.map((row) => row[3]).filter(Boolean))].sort();
  function addOptions(element, values) {
    values.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      element.append(option);
    });
  }
  addOptions($("#year-filter"), years);
  addOptions($("#country-filter"), countries);
  let frame;
  function renderMarkers() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      markers.clearLayers();
      const show = $("#show-occurrences").checked;
      const year = $("#year-filter").value;
      const country = $("#country-filter").value;
      const bounds = map.getBounds().pad(0.1);
      const buckets = new Map();
      let total = 0;
      for (const row of rows) {
        if (year && String(row[2]) !== year) continue;
        if (country && row[3] !== country) continue;
        total++;
        if (!show || Math.abs(row[0]) > 85.05112878 || !bounds.contains([row[0], row[1]])) continue;
        const point = map.latLngToContainerPoint([row[0], row[1]]);
        const key = `${Math.floor(point.x / 34)},${Math.floor(point.y / 34)}`;
        let bucket = buckets.get(key);
        if (!bucket) {
          bucket = { lat: row[0], lon: row[1], rows: [] };
          buckets.set(key, bucket);
        }
        bucket.rows.push(row);
      }
      $("#map-count").textContent = `筛选结果：${total.toLocaleString()} 条记录${show ? "" : "（图层已隐藏）"}`;
      for (const bucket of buckets.values()) {
        if (bucket.rows.length === 1) {
          L.circleMarker([bucket.lat, bucket.lon], { pane: "occurrences", radius: 5, color: "#fff", weight: 1, fillColor: "#c96c55", fillOpacity: 0.9 })
            .bindPopup(() => makeRecordPopup(bucket.rows[0])).addTo(markers);
        } else {
          const count = bucket.rows.length;
          const size = count > 99 ? 36 : 30;
          const icon = L.divIcon({ className: "cluster-icon", iconSize: [size, size], html: `<span class="cluster-bubble" style="width:${size}px;height:${size}px">${count > 999 ? "999+" : count}</span>` });
          L.marker([bucket.lat, bucket.lon], { icon }).on("click", () => {
            if (map.getZoom() < 12) {
              map.setView([bucket.lat, bucket.lon], Math.min(map.getZoom() + 2, 13));
            } else {
              const container = document.createElement("div");
              container.className = "map-popup";
              const intro = document.createElement("strong");
              intro.textContent = `此位置附近有 ${count} 条记录`;
              container.append(intro);
              bucket.rows.slice(0, 20).forEach((row) => {
                const line = document.createElement("div");
                const button = document.createElement("button");
                button.type = "button";
                button.className = "record-button";
                button.textContent = `${row[4] || row[2] || "未知日期"} · ${row[5] ? `GBIF ${row[5]}` : "无 GBIF 编号"} ›`;
                button.addEventListener("click", () => {
                  L.popup().setLatLng([row[0], row[1]]).setContent(makeRecordPopup(row)).openOn(map);
                });
                line.append(button);
                container.append(line);
              });
              if (count > 20) {
                const note = document.createElement("p");
                note.textContent = "这里只列出前 20 条；可通过年份筛选缩小范围。";
                container.append(note);
              }
              L.popup().setLatLng([bucket.lat, bucket.lon]).setContent(container).openOn(map);
            }
          }).addTo(markers);
        }
      }
    });
  }
  ["#show-occurrences", "#year-filter", "#country-filter"].forEach((selector) => $(selector).addEventListener("change", renderMarkers));
  map.on("moveend zoomend", renderMarkers);
  renderMarkers();
}

navigate();
