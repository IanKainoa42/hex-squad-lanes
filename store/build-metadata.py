#!/usr/bin/env python3
"""Build deterministic Fastlane metadata and screenshots from tracked store sources.

Normal generation requires an explicit disposable output directory:

    python3 store/build-metadata.py --output /path/to/release-staging

Use ``--check`` to validate the tracked listing and screenshots in a temporary
directory without writing generated state into the repository.
"""

import argparse
import re
import shutil
import sys
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "store" / "listing.md"
SCREENSHOT_SOURCE = ROOT / "store" / "screenshots"
OUTPUT_SENTINEL_NAME = ".hex-squad-metadata-output"
OUTPUT_SENTINEL_CONTENT = "hex-squad-build-metadata:v1\n"

LIMITS = {
    "name.txt": 30,
    "subtitle.txt": 30,
    "promotional_text.txt": 170,
    "keywords.txt": 100,
    "description.txt": 4000,
    "release_notes.txt": 4000,
}

SUPPORT_URL = "https://iankainoa42.github.io/cascadeian/support.html"
PRIVACY_URL = "https://iankainoa42.github.io/cascadeian/privacy.html"


def block(src, header, fenced=False):
    match = re.search(r"##\s*" + re.escape(header) + r"[^\n]*\n(.*?)(?=\n## |\n---|\Z)", src, re.S)
    if not match:
        return None
    body = match.group(1)
    if fenced:
        fence = re.search(r"```\n(.*?)```", body, re.S)
        return fence.group(1).strip() if fence else None
    lines = [line for line in body.strip().splitlines() if not line.strip().startswith(">")]
    text = "\n".join(lines).strip()
    backticked = re.match(r"^`([^`]+)`", text)
    return backticked.group(1).strip() if backticked else text


def source_assets():
    return [SRC, *sorted(SCREENSHOT_SOURCE.glob("*/*.png"))]


def validate_output(output):
    """Return a resolved safe output path or raise before any deletion occurs."""
    raw_output = Path(output).expanduser()
    if raw_output.is_symlink():
        raise ValueError(f"refusing symlink output directory: {raw_output}")

    target = raw_output.resolve(strict=False)
    forbidden = {Path("/").resolve(), Path.home().resolve(), ROOT.resolve()}
    if target in forbidden:
        raise ValueError(f"refusing unsafe output directory: {target}")

    for asset in source_assets():
        resolved_asset = asset.resolve()
        if resolved_asset == target or target in resolved_asset.parents:
            raise ValueError(f"output directory would contain source asset: {resolved_asset}")

    if target.exists():
        if not target.is_dir():
            raise ValueError(f"output exists and is not a directory: {target}")
        sentinel = target / OUTPUT_SENTINEL_NAME
        owned = (
            sentinel.is_file()
            and not sentinel.is_symlink()
            and sentinel.read_text(encoding="utf-8") == OUTPUT_SENTINEL_CONTENT
        )
        if not owned:
            raise ValueError(
                f"existing output is not owned by build-metadata.py; refusing to delete: {target}"
            )

    return target


def write_text(path, value):
    with path.open("w", encoding="utf-8", newline="\n") as handle:
        handle.write(value.rstrip() + "\n")


def generate(output):
    output = validate_output(output)
    if output.exists():
        shutil.rmtree(output)
    output.mkdir(parents=True)
    write_text(output / OUTPUT_SENTINEL_NAME, OUTPUT_SENTINEL_CONTENT)

    metadata = output / "metadata"
    locale = metadata / "en-US"
    review = metadata / "review_information"
    screenshots = output / "screenshots" / "en-US"
    for directory in (locale, review, screenshots):
        directory.mkdir(parents=True, exist_ok=True)

    listing = SRC.read_text(encoding="utf-8")
    fields = {
        "name.txt": "Hex Squad Tactics",
        "subtitle.txt": block(listing, "Subtitle (30 char max)"),
        "promotional_text.txt": block(
            listing,
            "Promotional Text (170 char max — editable anytime without review)",
        ),
        "keywords.txt": block(listing, "Keywords (100 char max, comma-separated, no spaces)"),
        "description.txt": block(listing, "Description (4000 char max)"),
        "support_url.txt": SUPPORT_URL,
        "privacy_url.txt": PRIVACY_URL,
        "release_notes.txt": block(listing, "Release Notes (What's New, 4000 char max)"),
    }

    problems = []
    for filename, value in fields.items():
        if not value:
            problems.append(f"{filename}: could not be parsed out of listing.md")
            continue
        value = value.strip()
        limit = LIMITS.get(filename)
        if limit and len(value) > limit:
            problems.append(f"{filename}: {len(value)} chars exceeds the App Store limit of {limit}")
        write_text(locale / filename, value)

    notes = block(listing, "Review notes (App Review Information → Notes)", fenced=True)
    if not notes:
        problems.append("review notes: not found in listing.md")
    else:
        write_text(review / "notes.txt", notes)
    write_text(review / "email_address.txt", "iankainoa42@gmail.com")
    write_text(review / "first_name.txt", "Ian")
    write_text(review / "last_name.txt", "Richardson")
    write_text(review / "demo_user.txt", "")
    write_text(review / "demo_password.txt", "")

    for filename, header in (
        ("copyright.txt", "Copyright"),
        ("primary_category.txt", "Primary Category"),
        ("primary_first_sub_category.txt", "Primary Subcategory One"),
        ("primary_second_sub_category.txt", "Primary Subcategory Two"),
    ):
        value = block(listing, header)
        if not value:
            problems.append(f'{filename}: "## {header}" not found in listing.md')
        else:
            write_text(metadata / filename, value)

    phone = block(listing, "App Review Phone")
    if not phone or phone.strip() == "REPLACE_WITH_YOUR_PHONE":
        problems.append(
            'review_information/phone_number.txt: set "## App Review Phone" in '
            "listing.md to a real number -- ASC requires it for a first submission"
        )
    else:
        write_text(review / "phone_number.txt", phone)

    screenshot_count = 0
    for device in ("ipad-13", "iphone-6.9"):
        source_directory = SCREENSHOT_SOURCE / device
        if not source_directory.is_dir():
            problems.append(f"screenshots/{device}: directory missing")
            continue
        device_count = 0
        for source_path in sorted(source_directory.glob("*.png")):
            destination = screenshots / f"{device}-{source_path.name}"
            shutil.copyfile(source_path, destination)
            screenshot_count += 1
            device_count += 1
        if device_count == 0:
            problems.append(f"screenshots/{device}: no PNG files found")
    if screenshot_count == 0:
        problems.append("no screenshots copied -- Apple requires at least one per supported device family")

    for filename in fields:
        path = locale / filename
        if path.exists():
            length = len(path.read_text(encoding="utf-8").strip())
            suffix = f"  (limit {LIMITS[filename]})" if filename in LIMITS else ""
            print(f"  {filename:24} {length:5} chars{suffix}")
    print(f'  {"screenshots":24} {screenshot_count:5} files')

    if problems:
        print("\nPROBLEMS:")
        for problem in problems:
            print("  -", problem)
        raise ValueError("metadata validation failed")

    print(f"\nOK. Release metadata staged at {output}")
    return output


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    destination = parser.add_mutually_exclusive_group(required=True)
    destination.add_argument("--output", type=Path, help="directory to recreate with release metadata")
    destination.add_argument(
        "--check",
        action="store_true",
        help="validate using a temporary directory and leave no generated repository state",
    )
    return parser.parse_args(argv)


def main(argv=None):
    args = parse_args(argv)
    try:
        if args.check:
            with tempfile.TemporaryDirectory(prefix="hex-squad-metadata-") as temporary:
                generate(Path(temporary) / "release")
            print("CHECK_OK=true")
        else:
            generate(args.output)
    except (OSError, ValueError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
