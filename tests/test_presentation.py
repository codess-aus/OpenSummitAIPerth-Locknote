import re
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import yaml

import hooks


class PresentationTests(unittest.TestCase):
    def test_scripts_are_audience_facing_and_complete(self):
        config = hooks.on_config(SimpleNamespace(extra={}))
        scenes = config.extra["scenes"]
        self.assertEqual(len(scenes), 13)
        self.assertEqual(sum(scene["duration"] for scene in scenes), 1500)
        text = "\n".join(scene["script"] for scene in scenes)
        self.assertIsNone(
            re.search(
                r"\[Walk on|\[Pause|Play the recording|Point to the "
                r"left panel|Turn to the person next to you|no demo recording",
                text,
                re.IGNORECASE,
            )
        )

    def test_missing_scene_script_fails_the_build(self):
        scenes = yaml.safe_load(Path("theme/scenes.yml").read_text(encoding="utf-8"))
        with patch.object(hooks.yaml, "safe_load", side_effect=[scenes, {}]):
            with self.assertRaisesRegex(ValueError, "Every scene"):
                hooks.on_config(SimpleNamespace(extra={}))


if __name__ == "__main__":
    unittest.main()
