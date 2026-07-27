from __future__ import annotations

import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, UnidentifiedImageError


ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "artifacts" / "production-v3"
CONTACT_SHEET = OUTPUT_DIR / "asset-contact-sheet.png"
AUDIT = OUTPUT_DIR / "asset-audit.md"

ASSET_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".svg", ".ttf", ".otf", ".wav", ".mp3", ".ogg", ".m4a"}
IGNORED_PARTS = {".git", "node_modules", "dist"}

PURPOSES = {
    "app-icon.png": "Android/iOS app and adaptive icon",
    "arrow_up.png": "legacy upward direction mark",
    "arrow_right.png": "legacy right direction mark",
    "arrow_down.png": "legacy downward direction mark",
    "arrow_left.png": "legacy left direction mark",
    "close.png": "legacy close control",
    "fire_hazard.png": "legacy hazard illustration",
    "hero-map.png": "legacy home hero bitmap",
    "home.png": "legacy Home control",
    "key.png": "legacy key/gameplay icon",
    "lock.png": "legacy locked-level icon",
    "next.png": "legacy next control",
    "person.png": "legacy person marker",
    "play.png": "legacy play control",
    "restart.png": "legacy restart control",
    "wall.png": "legacy wall illustration",
}

DECISIONS = {
    "app-icon.png": ("improve", "High-resolution but visually tied to the rejected legacy direction; replace only when final brand is selected."),
    "arrow_up.png": ("replace", "Direction art is soft/bitmap-based and does not scale as cleanly as a single original SVG path."),
    "arrow_right.png": ("replace", "Direction art is soft/bitmap-based and does not scale as cleanly as a single original SVG path."),
    "arrow_down.png": ("replace", "Direction art is soft/bitmap-based and does not scale as cleanly as a single original SVG path."),
    "arrow_left.png": ("replace", "Direction art is soft/bitmap-based and does not scale as cleanly as a single original SVG path."),
    "close.png": ("remove later", "Unused legacy UI bitmap; native/vector control is more accessible and density-independent."),
    "fire_hazard.png": ("replace", "Readable but stylistically disconnected and too illustrative for the selected minimal system."),
    "hero-map.png": ("replace", "Large 2.2 MB advertising-style bitmap; not used and unsuitable for a compact production Home hierarchy."),
    "home.png": ("remove later", "Unused legacy UI bitmap."),
    "key.png": ("remove later", "Unused and not part of current mechanics."),
    "lock.png": ("replace", "Unused legacy bitmap; production selector needs a coherent custom symbol."),
    "next.png": ("remove later", "Unused legacy UI bitmap."),
    "person.png": ("remove later", "The person badge is explicitly excluded from the production agent design."),
    "play.png": ("remove later", "Unused legacy UI bitmap."),
    "restart.png": ("remove later", "Unused legacy UI bitmap."),
    "wall.png": ("replace", "Readable but too detailed/bitmap-like and not part of the final material system."),
}


def relative(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def discover() -> list[Path]:
    result: list[Path] = []
    for path in ROOT.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in ASSET_EXTENSIONS:
            continue
        if any(part in IGNORED_PARTS for part in path.parts):
            continue
        result.append(path)
    return sorted(result, key=lambda item: relative(item).lower())


def image_metadata(path: Path) -> tuple[str, str, str]:
    if path.suffix.lower() == ".svg":
        return "vector", "SVG", "yes/shape-dependent"
    if path.suffix.lower() in {".ttf", ".otf"}:
        return "font", path.suffix[1:].upper(), "n/a"
    if path.suffix.lower() in {".wav", ".mp3", ".ogg", ".m4a"}:
        return "audio", path.suffix[1:].upper(), "n/a"
    try:
        with Image.open(path) as image:
            width, height = image.size
            alpha = "no"
            if "A" in image.getbands():
                extrema = image.getchannel("A").getextrema()
                alpha = "yes" if extrema[0] < 255 else "opaque alpha channel"
            return f"{width}×{height}", image.format or path.suffix[1:].upper(), alpha
    except (UnidentifiedImageError, OSError):
        return "unreadable", path.suffix[1:].upper(), "unknown"


def usage_for(path: Path) -> str:
    rel = relative(path)
    if rel == "src/assets/app-icon.png":
        return "yes — app.json icon/adaptive icon"
    if rel.startswith("src/assets/"):
        return "no current TS/TSX reference"
    if rel.startswith("artifacts/vertical-slice/") or rel.startswith("artifacts/ui-redesign-before"):
        return "yes — retained baseline/evidence"
    if rel.startswith("artifacts/") or path.parent == ROOT:
        return "no — local debug/anti-reference capture"
    return "not referenced"


def purpose_for(path: Path) -> str:
    rel = relative(path)
    if rel.startswith("artifacts/vertical-slice/"):
        return "validated vertical-slice Android evidence"
    if rel.startswith("artifacts/ui-redesign-before"):
        return "legacy visual baseline"
    if rel.startswith("artifacts/") or path.parent == ROOT:
        return "local emulator/debug screenshot"
    return PURPOSES.get(path.name, "project media asset")


def decision_for(path: Path) -> tuple[str, str]:
    rel = relative(path)
    if rel.startswith("artifacts/vertical-slice/") or rel.startswith("artifacts/ui-redesign-before"):
        return "keep", "Historical evidence; never used as production art."
    if rel.startswith("artifacts/") or path.parent == ROOT:
        return "keep untracked", "Useful only as an anti-reference/debug trace; do not ship or delete automatically."
    return DECISIONS.get(path.name, ("review", "No production decision recorded yet."))


def write_audit(paths: list[Path]) -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    rows = [
        "# Production v3 asset audit",
        "",
        "Baseline: `a07e6bd394ca9d117b68714eee910a2f4406d35a`.",
        "",
        "The scan covers repository media plus preserved untracked emulator captures. No source asset was deleted.",
        "Current TypeScript/TSX usage was verified with `rg`; only `src/assets/app-icon.png` is referenced, through `app.json`.",
        "",
        "| Path | Bytes | Dimensions | Format | Transparency | Intended purpose | Used now | Production decision |",
        "| --- | ---: | ---: | --- | --- | --- | --- | --- |",
    ]
    for path in paths:
        dimensions, media_format, transparency = image_metadata(path)
        decision, reason = decision_for(path)
        rows.append(
            f"| `{relative(path)}` | {path.stat().st_size} | {dimensions} | {media_format} | "
            f"{transparency} | {purpose_for(path)} | {usage_for(path)} | **{decision}** — {reason} |"
        )

    rows.extend(
        [
            "",
            "## Findings",
            "",
            "- The legacy bitmap pack is internally consistent enough to preserve as source history, but it is not used by the current app UI.",
            "- `hero-map.png` is the largest production-source candidate at more than 2 MB and reads like an ad creative rather than in-product Home art.",
            "- Four separate direction PNGs risk visual-weight drift and filtering differences; one reusable SVG path is the production-safe replacement.",
            "- Wall and hazard bitmaps are readable but do not match the target Premium Soft Minimal material system.",
            "- Root `emu-*.png` and `artifacts/debug-*.png` files are local captures. They are retained and excluded from production use.",
            "- No JPEG, WebP, SVG, custom font, audio file, or Unity source asset existed at baseline.",
            "",
            "## Decision",
            "",
            "Keep the original files untouched. Build the selected production system under `src/assets/production` and switch usage deliberately.",
            "Do not copy pixels, shapes, or branding from external reference games.",
            "",
        ]
    )
    AUDIT.write_text("\n".join(rows), encoding="utf-8")


def checkerboard(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int], cell: int = 12) -> None:
    left, top, right, bottom = box
    for y in range(top, bottom, cell):
        for x in range(left, right, cell):
            color = (238, 240, 244) if ((x - left) // cell + (y - top) // cell) % 2 == 0 else (215, 219, 226)
            draw.rectangle((x, y, min(x + cell, right), min(y + cell, bottom)), fill=color)


def write_contact_sheet(paths: list[Path]) -> None:
    source_paths = [path for path in paths if relative(path).startswith("src/assets/")]
    columns = 4
    tile_width = 260
    tile_height = 220
    rows = (len(source_paths) + columns - 1) // columns
    sheet = Image.new("RGB", (columns * tile_width, rows * tile_height + 72), (247, 248, 251))
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()
    draw.text((24, 18), "Arrow Puzzle — baseline source asset contact sheet", fill=(30, 38, 56), font=font)
    draw.text((24, 40), "Generated from src/assets; checkerboard indicates transparency.", fill=(83, 92, 112), font=font)

    for index, path in enumerate(source_paths):
        column = index % columns
        row = index // columns
        x = column * tile_width
        y = row * tile_height + 72
        draw.rounded_rectangle((x + 8, y + 8, x + tile_width - 8, y + tile_height - 8), radius=14, fill=(255, 255, 255), outline=(220, 224, 232), width=2)
        image_box = (x + 24, y + 24, x + tile_width - 24, y + 162)
        checkerboard(draw, image_box)
        with Image.open(path) as source:
            image = source.convert("RGBA")
            image.thumbnail((image_box[2] - image_box[0] - 12, image_box[3] - image_box[1] - 12), Image.Resampling.LANCZOS)
            image_x = image_box[0] + (image_box[2] - image_box[0] - image.width) // 2
            image_y = image_box[1] + (image_box[3] - image_box[1] - image.height) // 2
            sheet.paste(image, (image_x, image_y), image)
        dimensions, media_format, transparency = image_metadata(path)
        draw.text((x + 22, y + 174), path.name, fill=(30, 38, 56), font=font)
        draw.text((x + 22, y + 190), f"{dimensions} · {media_format} · alpha: {transparency}", fill=(91, 100, 120), font=font)

    sheet.save(CONTACT_SHEET, format="PNG", optimize=True)


def main() -> None:
    paths = discover()
    write_audit(paths)
    write_contact_sheet(paths)
    print(f"audited={len(paths)}")
    print(f"audit={relative(AUDIT)}")
    print(f"contact_sheet={relative(CONTACT_SHEET)}")


if __name__ == "__main__":
    main()
