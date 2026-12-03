"""Load the one scene model shared by the story, HUD, sound and pitch."""

from pathlib import Path
import re

import yaml

# Private speaker notes live outside docs/ so MkDocs never publishes them.
NOTES = Path("content/speakernotes.md")

# Paragraphs that only make sense in the live room (audience prompts,
# demo hand-offs, MC thanks) are dropped from the public presentation script.
ROOM_ONLY = (
    "Good news for the phone cameras",
    "Quick show of hands",
    "Yep. Me too",
    "Let me show you",
    "Turn to the person next to you",
    "Excellent. Now you've got someone",
    "Thank you, Perth",
)


def public_script(raw):
    """Turn one slide of speaker notes into clean, audience-facing text."""
    text = re.sub(r"\s*\[[^\]]*\]", "", raw)  # remove [stage directions]
    paragraphs = [p.strip() for p in text.split("\n") if p.strip()]
    kept = [p for p in paragraphs if not p.startswith(ROOM_ONLY)]
    return "\n\n".join(kept)


def on_config(config):
    scenes = yaml.safe_load(Path("theme/scenes.yml").read_text(encoding="utf-8"))
    notes = NOTES.read_text(encoding="utf-8")
    scripts = re.split(r"^Slide \d+ .+$", notes, flags=re.MULTILINE)[1:]
    if len(scripts) != len(scenes):
        raise ValueError("Every scene must have exactly one script section.")
    for scene, script in zip(scenes, scripts):
        scene["script"] = public_script(script)
        # Fail the build if any stage direction slips through.
        if re.search(r"[\[\]]", scene["script"]):
            raise ValueError(f"Stage direction left in scene {scene['id']}.")
    if len({scene["id"] for scene in scenes}) != len(scenes):
        raise ValueError("Scene IDs must be unique.")
    if sum(scene["duration"] for scene in scenes) != 25 * 60:
        raise ValueError("The keynote cue sheet must total exactly 25 minutes.")
    config.extra["scenes"] = scenes
    return config
