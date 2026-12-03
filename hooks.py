"""Load the scene model and audience-facing presentation text."""

from pathlib import Path

import yaml


def on_config(config):
    scenes = yaml.safe_load(Path("theme/scenes.yml").read_text(encoding="utf-8"))
    scripts = yaml.safe_load(Path("content/presentation.yml").read_text(encoding="utf-8"))
    ids = [scene["id"] for scene in scenes]
    if len(set(ids)) != len(ids):
        raise ValueError("Scene IDs must be unique.")
    if not isinstance(scripts, dict) or set(scripts) != set(ids):
        raise ValueError("Every scene must have exactly one presentation script.")
    for scene in scenes:
        script = scripts[scene["id"]]
        if not isinstance(script, str) or not script.strip():
            raise ValueError(f"Presentation script is empty for {scene['id']}.")
        scene["script"] = script.strip()
    if sum(scene["duration"] for scene in scenes) != 25 * 60:
        raise ValueError("The keynote cue sheet must total exactly 25 minutes.")
    config.extra["scenes"] = scenes
    return config
