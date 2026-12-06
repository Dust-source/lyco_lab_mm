"""Prepare the pinned public image classifier for offline browser use."""
import base64
import argparse
import hashlib
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODEL_BASE = "https://huggingface.co/micposso/spotted-lanterfly-reco/resolve/445b0e5eefd72f48e813be4483cc0b454e393337/"
FILES = {
    "model.json": "cbe95969c8a44fd8f3e14f93b10ff4869d60ab29970c5e11fe514dbf4411f574",
    "metadata.json": "fa7ca7cf4446c3ea6003322cd3232e151ce171fc4e700f4e2dd6bdcc4e487c69",
    "model.weights.bin": "f65c03fecfa796c43fab5d685d1dd6d4e139fc05841b2b0cdbf421dd7cf229b7",
}


def download(url, digest=None):
    request = urllib.request.Request(url, headers={"User-Agent": "LycoLab-image-model/1.0"})
    with urllib.request.urlopen(request, timeout=120) as response:
        content = response.read()
    if digest and hashlib.sha256(content).hexdigest() != digest:
        raise ValueError(f"Checksum mismatch: {url}")
    return content


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-dir", type=Path, help="directory with the original files and tf.min.js")
    args = parser.parse_args()

    def get(name, url, digest):
        if args.source_dir is None:
            return download(url, digest)
        content = (args.source_dir / name).read_bytes()
        if hashlib.sha256(content).hexdigest() != digest:
            raise ValueError(f"Checksum mismatch: {args.source_dir / name}")
        return content

    files = {name: get(name, MODEL_BASE + name, digest) for name, digest in FILES.items()}
    model = json.loads(files["model.json"])
    metadata = json.loads(files["metadata.json"])
    if len(model["weightsManifest"]) != 1 or model["weightsManifest"][0]["paths"] != ["./model.weights.bin"]:
        raise ValueError("Unexpected model weights manifest")
    if len(metadata["labels"]) != 6 or metadata["imageSize"] != 224:
        raise ValueError("Unexpected model metadata")
    data = {
        "modelTopology": model["modelTopology"],
        "format": model["format"],
        "generatedBy": model["generatedBy"],
        "convertedBy": model["convertedBy"],
        "weightSpecs": model["weightsManifest"][0]["weights"],
        "weightData": base64.b64encode(files["model.weights.bin"]).decode("ascii"),
        "metadata": metadata,
    }
    library = get(
        "tf.min.js",
        "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js",
        "300dfae273d20b4046f46a06d735688f03675a807561e9bcb5f664eb2f3d2831",
    )
    license_text = download("https://raw.githubusercontent.com/tensorflow/tfjs/tfjs-v4.22.0/LICENSE")
    vendor = ROOT / "vendor" / "tensorflow"
    vendor.mkdir(parents=True, exist_ok=True)
    (vendor / "tf.min.js").write_bytes(library)
    (vendor / "LICENSE").write_bytes(license_text)
    path = ROOT / "data" / "image-model.js"
    path.write_text("window.lycoImageModel=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"Wrote {path} ({path.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
