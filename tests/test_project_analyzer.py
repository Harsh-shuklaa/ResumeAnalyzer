"""Unit tests for the Phase 1 Project Analyzer engine."""

import io
import json
import sys
import unittest
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

from app.services.project_analyzer.engine import analyze_zip_project
from app.services.project_analyzer.ingestion import IngestionError, inspect_zip_bytes


def _make_zip(entries: dict[str, str]) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        for path, content in entries.items():
            zf.writestr(path, content)
    return buf.getvalue()


class TestProjectAnalyzerPhase1(unittest.TestCase):
    def test_zip_analysis_detects_tech_readme_quality_and_deps(self):
        long_fn_body = "\n".join(["  const x = 1;"] * 65)
        raw = _make_zip(
            {
                "README.md": "# Demo App\n\n## Installation\nRun `npm install`.\n\n## Environment\nCopy `.env.example`.",
                "package.json": json.dumps(
                    {
                        "name": "demo",
                        "dependencies": {"express": "^4.18.0", "moment": "*"},
                    }
                ),
                "src/index.js": f"const express = require('express');\nfunction bigHandler() {{\n{long_fn_body}\n}}\n",
                "app.py": "def risky():\n    try:\n        return 1\n    except:\n        return 0\n",
                "node_modules/ignored/index.js": "console.log('ignored');",
            }
        )
        res = analyze_zip_project(raw, "demo-project.zip")
        self.assertEqual(res["project"]["name"], "demo-project")
        self.assertIn("JavaScript", res["project"]["programmingLanguages"])
        self.assertIn("Python", res["project"]["programmingLanguages"])
        self.assertIn("Express.js", res["project"]["technologies"])
        self.assertEqual(res["structure"]["ignoredFiles"], 1)
        self.assertGreater(res["overallScore"], 0)
        self.assertTrue(len(res["issues"]) >= 3)

        titles = [i["title"] for i in res["issues"]]
        self.assertTrue(any("Bare `except:`" in t for t in titles))
        self.assertTrue(any("Unpinned Dependency" in t for t in titles))

        not_eval = [c for c in res["categoryScores"] if c["status"] == "not_evaluated"]
        self.assertEqual(len(not_eval), 4)

    def test_zip_path_traversal_is_blocked(self):
        raw = _make_zip({"../evil.txt": "hack"})
        with self.assertRaises(IngestionError):
            inspect_zip_bytes(raw, "evil.zip")


if __name__ == "__main__":
    unittest.main()
