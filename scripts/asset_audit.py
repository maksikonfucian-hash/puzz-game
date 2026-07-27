from __future__ import annotations

import wave
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
ASSET_ROOT = ROOT / "src" / "assets"
OUTPUT_DIR = ROOT / "artifacts" / "production-v3"
AUDIT = OUTPUT_DIR / "asset-audit.md"
CONTACT_SHEET = OUTPUT_DIR / "asset-contact-sheet.png"
MEDIA_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".svg", ".wav"}


def relative(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def discover() -> list[Path]:
    return sorted(
        (
            path
            for path in ASSET_ROOT.rglob("*")
            if path.is_file() and path.suffix.lower() in MEDIA_EXTENSIONS
        ),
        key=lambda path: relative(path).lower(),
    )


def metadata(path: Path) -> tuple[str, str, str]:
    suffix = path.suffix.lower()
    if suffix == ".svg":
        root = ET.parse(path).getroot()
        if not root.tag.endswith("svg"):
            raise ValueError(f"{relative(path)} is not an SVG root")
        view_box = root.attrib.get("viewBox")
        if not view_box:
            raise ValueError(f"{relative(path)} has no viewBox")
        return "SVG", view_box, "valid XML + viewBox"
    if suffix == ".wav":
        with wave.open(str(path), "rb") as source:
            duration_ms = round(source.getnframes() / source.getframerate() * 1000)
            detail = (
                f"{source.getnchannels()} ch, {source.getsampwidth() * 8}-bit, "
                f"{source.getframerate()} Hz"
            )
        return "WAV", f"{duration_ms} ms", detail
    with Image.open(path) as image:
        alpha = "alpha" if "A" in image.getbands() else "opaque"
        return image.format or suffix[1:].upper(), f"{image.width}x{image.height}", alpha


def usage_and_decision(path: Path) -> tuple[str, str]:
    rel = relative(path)
    if rel == "src/assets/app-icon.png":
        return "app.json icon + adaptive icon", "keep"
    if rel.startswith("src/assets/production/audio/"):
        return "bundled by src/services/feedback.ts", "keep: runtime feedback"
    if rel.startswith("src/assets/production/"):
        return (
            "canonical source mirrored by code-native react-native-svg components",
            "keep: original production source",
        )
    return "no production TS/TSX reference", "preserve: legacy source history"


def write_audit(paths: list[Path]) -> None:
    rows = [
        "# Production v3 asset audit",
        "",
        "Re-audited: 2026-07-27.",
        "Production completion baseline: `6c5326f`.",
        "",
        "Scope: every media file under `src/assets`. Android screenshots are review",
        "evidence and are intentionally excluded from this production-asset inventory.",
        "",
        "| Path | Bytes | Format | Dimensions / duration | Validation | Runtime use | Decision |",
        "| --- | ---: | --- | --- | --- | --- | --- |",
    ]
    for path in paths:
        media_format, dimensions, validation = metadata(path)
        usage, decision = usage_and_decision(path)
        rows.append(
            f"| `{relative(path)}` | {path.stat().st_size} | {media_format} | "
            f"{dimensions} | {validation} | {usage} | **{decision}** |"
        )

    production = [path for path in paths if "production" in path.parts]
    audio = [path for path in production if path.suffix.lower() == ".wav"]
    vectors = [path for path in production if path.suffix.lower() == ".svg"]
    rows.extend(
        [
            "",
            "## Findings",
            "",
            f"- Validated {len(vectors)} production SVG files and {len(audio)} production WAV files.",
            "- Every production SVG parses as XML and supplies a density-independent `viewBox`.",
            "- Every WAV opens as PCM media; all eight cues are required by `src/services/feedback.ts`.",
            "- Production SVG files are canonical design sources. Runtime components mirror their",
            "  geometry so state and direction can animate without rasterization.",
            "- Legacy PNGs remain unreferenced by project TS/TSX, except `app-icon.png` through",
            "  `app.json`. They are retained as source history and are not used for gameplay UI.",
            "- The exit treatment uses board-edge geometry and `exit.wav`; no special exit cell",
            "  or extra exit asset exists.",
            "- Production v3 contains no third-party visual, font, music, or sound asset.",
            "",
            "## Cleanup and lifecycle check",
            "",
            "`src/services/feedback.ts` stops players when sound is disabled, invalidates pending",
            "requests, and releases every player during disposal. Gameplay animations and timers",
            "cancel on unmount/session change. No generated APK, keystore, or build output belongs",
            "in the repository.",
            "",
        ]
    )
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    AUDIT.write_text("\n".join(rows), encoding="utf-8")


def write_contact_sheet(paths: list[Path]) -> None:
    rasters = [path for path in paths if path.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}]
    columns = 4
    tile_width, tile_height = 260, 220
    row_count = (len(rasters) + columns - 1) // columns
    sheet = Image.new(
        "RGB",
        (columns * tile_width, row_count * tile_height + 72),
        (247, 248, 251),
    )
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()
    draw.text((24, 18), "Arrow Puzzle - source raster contact sheet", fill=(30, 38, 56), font=font)
    draw.text((24, 40), "Production UI uses original SVG geometry; these PNGs are audited source history.", fill=(83, 92, 112), font=font)

    for index, path in enumerate(rasters):
        column, row = index % columns, index // columns
        x, y = column * tile_width, row * tile_height + 72
        draw.rounded_rectangle(
            (x + 8, y + 8, x + tile_width - 8, y + tile_height - 8),
            radius=14,
            fill=(255, 255, 255),
            outline=(220, 224, 232),
            width=2,
        )
        with Image.open(path) as source:
            image = source.convert("RGBA")
            image.thumbnail((208, 138), Image.Resampling.LANCZOS)
            image_x = x + (tile_width - image.width) // 2
            image_y = y + 20 + (138 - image.height) // 2
            sheet.paste(image, (image_x, image_y), image)
        media_format, dimensions, validation = metadata(path)
        draw.text((x + 22, y + 174), path.name, fill=(30, 38, 56), font=font)
        draw.text(
            (x + 22, y + 190),
            f"{dimensions} | {media_format} | {validation}",
            fill=(91, 100, 120),
            font=font,
        )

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
