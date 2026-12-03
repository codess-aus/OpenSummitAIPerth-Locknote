"""Load the one scene model shared by the story, HUD, sound and pitch."""

from pathlib import Path
import re

import yaml


def on_config(config):
    scenes = yaml.safe_load(Path("theme/scenes.yml").read_text(encoding="utf-8"))
    notes = Path("docs/assets/speakernotes.md").read_text(encoding="utf-8")
    scripts = re.split(r"^Slide \d+ .+$", notes, flags=re.MULTILINE)[1:]
    if len(scripts) != len(scenes):
        raise ValueError("Every scene must have its original speaker script.")
    for scene, script in zip(scenes, scripts):
        scene["script"] = re.sub(r"\[([^\]]+)\]", r"(\1)", script.strip())
    if len({scene["id"] for scene in scenes}) != len(scenes):
        raise ValueError("Scene IDs must be unique.")
    if sum(scene["duration"] for scene in scenes) != 25 * 60:
        raise ValueError("The keynote cue sheet must total exactly 25 minutes.")
    config.extra["scenes"] = scenes
    return config
