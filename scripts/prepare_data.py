"""Prepare local static assets from the existing research data."""
from __future__ import annotations

import csv
import json
import math
import zipfile
from pathlib import Path

import numpy as np
import rasterio
from PIL import Image
from rasterio.enums import Resampling
from rasterio.transform import from_bounds
from rasterio.warp import reproject

ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / "lanternfly-site"
DATA = SITE / "data"
DATA.mkdir(parents=True, exist_ok=True)
WIDTH, HEIGHT = 2160, 1080
LAT_LIMIT = 85.05112878
METERS = 20037508.342789244
WEB_TRANSFORM = from_bounds(-METERS, -METERS, METERS, METERS, 2160, 2160)
GLOBAL_TRANSFORM = from_bounds(-180, -90, 180, 90, WIDTH, HEIGHT)
EAST = ROOT / "east_asia" / "rf_compact" / "final" / "random_forest_score.tif"


def src_from_zip(zip_path: Path, member: str) -> str:
    return "/vsizip/" + zip_path.resolve().as_posix() + "/" + member


def read_global(path: str) -> np.ndarray:
    with rasterio.open(path) as src:
        values = src.read(1, out_shape=(HEIGHT, WIDTH), out_dtype="float32", resampling=Resampling.average)
        if src.nodata is not None and np.isfinite(src.nodata):
            values[values == src.nodata] = np.nan
        return values


def climate(name: str) -> np.ndarray:
    monthly_sum = np.zeros((12, HEIGHT, WIDTH), dtype=np.float32)
    monthly_count = np.zeros((12, HEIGHT, WIDTH), dtype=np.uint8)
    for period, years in [("2010-2019", range(2015, 2020)), ("2020-2024", range(2020, 2025))]:
        archive = ROOT / "environment_raw" / "climate" / f"wc2.1_cruts4.09_2.5m_{name}_{period}.zip"
        for year in years:
            for month in range(1, 13):
                member = f"wc2.1_cruts4.09_2.5m_{name}_{year}-{month:02d}.tif"
                a = read_global(src_from_zip(archive, member))
                valid = np.isfinite(a)
                monthly_sum[month - 1] += np.where(valid, a, 0)
                monthly_count[month - 1] += valid
            print(f"{name} {year} 完成", flush=True)
    complete = np.all(monthly_count == 10, axis=0)
    means = monthly_sum / 10
    if name == "prec":
        result = means.sum(axis=0)
    elif name == "tmin":
        result = means.min(axis=0)
    else:
        result = means.max(axis=0)
    result[~complete] = np.nan
    return result


def render_raster(values: np.ndarray, transform, crs, key: str, minimum: float, maximum: float, colors: list[list[int]]) -> None:
    warped = np.full((2160, 2160), np.nan, dtype=np.float32)
    reproject(
        values, warped, src_transform=transform, src_crs=crs, src_nodata=np.nan,
        dst_transform=WEB_TRANSFORM, dst_crs="EPSG:3857", dst_nodata=np.nan,
        resampling=Resampling.nearest,
    )
    valid = np.isfinite(warped)
    scaled = np.clip(np.nan_to_num((warped - minimum) / (maximum - minimum)), 0, 1)
    stops = np.linspace(0, 1, len(colors))
    rgba = np.zeros((*warped.shape, 4), dtype=np.uint8)
    for channel in range(3):
        rgba[:, :, channel] = np.interp(scaled, stops, [c[channel] for c in colors]).astype(np.uint8)
    rgba[:, :, 3] = np.where(valid, 205, 0).astype(np.uint8)
    Image.fromarray(rgba).save(DATA / f"{key}.png", optimize=True)
    print(f"已生成图层 {key}", flush=True)


def main() -> None:
    temperatures = [[25, 68, 109], [85, 154, 168], [242, 219, 152], [209, 99, 67]]
    rain = [[232, 214, 162], [134, 181, 145], [54, 133, 129], [29, 66, 112]]
    elevation_colors = [[231, 220, 179], [153, 183, 142], [133, 117, 91], [244, 241, 229]]
    score_colors = [[44, 104, 123], [111, 168, 146], [239, 213, 122], [187, 67, 54]]
    arrays = {}
    for key, source, lo, hi, colors in [
        ("cold", "tmin", -30, 25, temperatures),
        ("warm", "tmax", 0, 40, temperatures),
        ("rain", "prec", 0, 3000, rain),
    ]:
        arrays[key] = climate(source)
        render_raster(arrays[key], GLOBAL_TRANSFORM, "EPSG:4326", key, lo, hi, colors)
    elev_zip = ROOT / "environment_raw" / "elevation" / "wc2.1_2.5m_elev.zip"
    with zipfile.ZipFile(elev_zip) as archive:
        member = next(n for n in archive.namelist() if n.lower().endswith(".tif"))
    arrays["elevation"] = read_global(src_from_zip(elev_zip, member))
    arrays["elevation"][arrays["elevation"] <= -32768] = np.nan
    render_raster(arrays["elevation"], GLOBAL_TRANSFORM, "EPSG:4326", "elevation", 0, 4000, elevation_colors)
    with rasterio.open(EAST) as src:
        values = src.read(1).astype(np.float32)
        values[values == src.nodata] = np.nan
        render_raster(values, src.transform, src.crs, "prediction", 0, 1, score_colors)

    records = []
    with (ROOT / "0001437-261203113834103.csv").open("r", encoding="utf-8-sig", newline="") as file:
        for row in csv.DictReader(file, delimiter="\t"):
            try:
                lat, lon = float(row["decimalLatitude"]), float(row["decimalLongitude"])
                if not (math.isfinite(lat) and math.isfinite(lon) and -90 <= lat <= 90 and -180 <= lon <= 180) or (lat == 0 and lon == 0):
                    continue
            except (TypeError, ValueError):
                continue
            try:
                year = int(row["year"])
                if not 1000 <= year <= 2100:
                    year = None
            except (TypeError, ValueError):
                year = None
            y = min(HEIGHT - 1, max(0, int((90 - lat) / 180 * HEIGHT)))
            x = min(WIDTH - 1, max(0, int((lon + 180) / 360 * WIDTH)))
            environment = []
            for key in ["cold", "warm", "rain", "elevation"]:
                v = float(arrays[key][y, x])
                environment.append(round(v, 1) if math.isfinite(v) else None)
            records.append([
                lat, lon, year, row["countryCode"], row["eventDate"], row["gbifID"],
                row["license"], row["rightsHolder"], row["issue"], *environment,
            ])
    with (DATA / "occurrences.json").open("w", encoding="utf-8") as file:
        json.dump(records, file, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    make_local_entry()
    with (DATA / "metadata.json").open("w", encoding="utf-8") as file:
        json.dump({"records": len(records), "latLimit": LAT_LIMIT}, file, ensure_ascii=False)
    print(f"已导出 {len(records)} 条有效坐标记录", flush=True)


def make_local_entry() -> None:
    data = (DATA / "occurrences.json").read_text(encoding="utf-8")
    (DATA / "occurrences.js").write_text("window.lycoOccurrences=" + data + ";\n", encoding="utf-8")
    html = (SITE / "index.html").read_text(encoding="utf-8")
    html = html.replace("<head>", '<head>\n  <base href="./lanternfly-site/">', 1)
    html = html.replace('href="#', 'href="../斑衣蜡蝉观察站.html#')
    (ROOT / "斑衣蜡蝉观察站.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    main()
