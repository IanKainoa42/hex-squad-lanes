import hashlib
import importlib.util
import io
import subprocess
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[1]
SCRIPT = REPO_ROOT / "store" / "build-metadata.py"
PYTHON = "/usr/bin/python3"


def load_builder_module():
    spec = importlib.util.spec_from_file_location("build_metadata", SCRIPT)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def tree_digest(root):
    files = {}
    for path in sorted(root.rglob("*")):
        if path.is_file():
            files[path.relative_to(root).as_posix()] = hashlib.sha256(path.read_bytes()).hexdigest()
    return files


def repository_state(root):
    state = {}
    for path in sorted(root.rglob("*")):
        relative = path.relative_to(root)
        if ".git" in relative.parts or "__pycache__" in relative.parts:
            continue
        stat = path.stat()
        state[relative.as_posix()] = (
            "directory" if path.is_dir() else "file",
            stat.st_size,
            stat.st_mtime_ns,
        )
    return state


class BuildMetadataTests(unittest.TestCase):
    def run_builder(self, *args):
        return subprocess.run(
            [PYTHON, str(SCRIPT), *map(str, args)],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
        )

    def test_repeated_generation_is_byte_identical(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            output = Path(temp_dir) / "release"
            first = self.run_builder("--output", output)
            self.assertEqual(first.returncode, 0, first.stdout + first.stderr)
            first_tree = tree_digest(output)

            second = self.run_builder("--output", output)
            self.assertEqual(second.returncode, 0, second.stdout + second.stderr)
            self.assertEqual(tree_digest(output), first_tree)
            self.assertEqual(
                sorted((output / "screenshots" / "en-US").glob("*.png"))[0].name,
                "ipad-13-01-firefight.png",
            )
            self.assertEqual(
                (output / ".hex-squad-metadata-output").read_text(encoding="utf-8"),
                "hex-squad-build-metadata:v1\n",
            )
            self.assertEqual(len(first_tree), 30)

    def test_generation_removes_stale_files_only_inside_output(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            output = Path(temp_dir) / "release"
            outside = Path(temp_dir) / "keep.txt"
            outside.write_text("keep\n", encoding="utf-8")

            first = self.run_builder("--output", output)
            self.assertEqual(first.returncode, 0, first.stdout + first.stderr)
            stale = output / "metadata" / "en-US" / "stale.txt"
            stale.write_text("stale\n", encoding="utf-8")

            second = self.run_builder("--output", output)
            self.assertEqual(second.returncode, 0, second.stdout + second.stderr)
            self.assertFalse(stale.exists())
            self.assertEqual(outside.read_text(encoding="utf-8"), "keep\n")

    def test_existing_unowned_output_is_rejected_without_deleting_contents(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            output = Path(temp_dir) / "release"
            output.mkdir()
            valuable = output / "valuable.txt"
            valuable.write_text("preserve me\n", encoding="utf-8")

            result = self.run_builder("--output", output)

            self.assertNotEqual(result.returncode, 0)
            self.assertIn("not owned", result.stderr)
            self.assertEqual(valuable.read_text(encoding="utf-8"), "preserve me\n")

    def test_incorrect_ownership_sentinel_is_rejected_without_deletion(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            output = Path(temp_dir) / "release"
            output.mkdir()
            sentinel = output / ".hex-squad-metadata-output"
            sentinel.write_text("some-other-tool\n", encoding="utf-8")
            valuable = output / "valuable.txt"
            valuable.write_text("preserve me\n", encoding="utf-8")

            result = self.run_builder("--output", output)

            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(sentinel.read_text(encoding="utf-8"), "some-other-tool\n")
            self.assertTrue(valuable.exists())

    def test_unsafe_output_targets_are_rejected_before_deletion(self):
        builder = load_builder_module()
        self.assertTrue(hasattr(builder, "validate_output"))
        unsafe_targets = [
            Path("/"),
            Path.home(),
            REPO_ROOT,
            REPO_ROOT / "store",
            Path("/Applications"),
            Path.home() / "Documents",
            REPO_ROOT / "tests",
        ]

        for target in unsafe_targets:
            with self.subTest(target=target):
                with self.assertRaises(ValueError):
                    builder.validate_output(target)

    def test_each_supported_device_family_requires_a_screenshot(self):
        builder = load_builder_module()
        with tempfile.TemporaryDirectory() as temp_dir:
            temp_root = Path(temp_dir)
            screenshot_source = temp_root / "source-screenshots"
            (screenshot_source / "ipad-13").mkdir(parents=True)
            (screenshot_source / "iphone-6.9").mkdir(parents=True)
            (screenshot_source / "ipad-13" / "01-fixture.png").write_bytes(b"fixture")
            output = temp_root / "release"
            stdout = io.StringIO()
            stderr = io.StringIO()
            original_source = builder.SCREENSHOT_SOURCE
            builder.SCREENSHOT_SOURCE = screenshot_source
            try:
                with redirect_stdout(stdout), redirect_stderr(stderr):
                    result = builder.main(["--output", str(output)])
            finally:
                builder.SCREENSHOT_SOURCE = original_source

            self.assertEqual(result, 1)
            self.assertIn("screenshots/iphone-6.9", stdout.getvalue() + stderr.getvalue())

    def test_check_uses_temporary_output_and_leaves_repository_unchanged(self):
        before = repository_state(REPO_ROOT)

        checked = self.run_builder("--check")

        self.assertEqual(checked.returncode, 0, checked.stdout + checked.stderr)
        after = repository_state(REPO_ROOT)
        self.assertEqual(after, before)

    def test_normal_generation_requires_output(self):
        result = self.run_builder()

        self.assertNotEqual(result.returncode, 0)
        self.assertIn("--output", result.stderr)


if __name__ == "__main__":
    unittest.main()
