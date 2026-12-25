#!/usr/bin/env python
"""把旧站点说说里的图片导出到新博客并压缩尺寸。

用法（需要 Pillow）：python scripts/export-media.py
源数据：../personal-site/data/site.json 与 data/uploads/
输出：assets/images/posts/ 和 assets/images/hero/
"""
from __future__ import annotations

import json
import os
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SOURCE_SITE = ROOT.parent / "personal-site"
SOURCE_DATA = SOURCE_SITE / "data" / "site.json"
UPLOADS = SOURCE_SITE / "data" / "uploads"
POSTS_OUT = ROOT / "assets" / "images" / "posts"
HERO_OUT = ROOT / "assets" / "images" / "hero"

# 首页高清风景图（来自旧站点 public/backgrounds，Unsplash 可免费使用）
HERO_SOURCES = [
    ("mist.jpg", "hero-1.jpg"),
    ("coast.jpg", "hero-2.jpg"),
    ("valley.jpg", "hero-3.jpg"),
]

FULL_MAX = 1800
FULL_QUALITY = 86
THUMB_MAX = 720
THUMB_QUALITY = 80
HERO_MAX = 1920
HERO_QUALITY = 84


def save_resized(image: Image.Image, output: Path, max_side: int, quality: int) -> None:
    image = ImageOps.exif_transpose(image).convert("RGB")
    image.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)
    image.save(output, "JPEG", quality=quality, optimize=True, progressive=True)


def main() -> None:
    data = json.loads(SOURCE_DATA.read_text(encoding="utf-8"))
    POSTS_OUT.mkdir(parents=True, exist_ok=True)
    HERO_OUT.mkdir(parents=True, exist_ok=True)

    seen = set()
    used = 0
    for post in data.get("posts", []):
        for url in post.get("images", []):
            filename = Path(url).name
            if filename in seen:
                continue
            seen.add(filename)
            source = UPLOADS / filename
            if not source.exists():
                print("缺图，跳过:", source)
                continue
            with Image.open(source) as image:
                save_resized(image, POSTS_OUT / filename, FULL_MAX, FULL_QUALITY)
                save_resized(image, POSTS_OUT / f"{Path(filename).stem}-thumb.jpg", THUMB_MAX, THUMB_QUALITY)
            used += 1
            print("导出:", filename)

    for source_name, output_name in HERO_SOURCES:
        source = SOURCE_SITE / "public" / "backgrounds" / source_name
        if not source.exists():
            print("hero 缺图:", source)
            continue
        with Image.open(source) as image:
            save_resized(image, HERO_OUT / output_name, HERO_MAX, HERO_QUALITY)
        print("hero:", output_name)

    print(f"完成：{used} 张说说图片，{len(HERO_SOURCES)} 张风景大图。")


if __name__ == "__main__":
    main()
