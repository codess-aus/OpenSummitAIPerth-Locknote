# OpenSummitAIPerth-Locknote

Open Summit AI Perth on Thursday 3 December, with a keynote from 2:20pm to 2:45pm.

We ask our keynotes to open up their best use cases: the best things they're using AI for, where they're getting the most out of it, and practical examples that are relevant to a broad audience, from enterprise to small business.

It's grounded in implementation and execution, so we don't really talk about theory. We want to skill people up and introduce them to new technologies, so everyone leaves with practical advice they can use.

## Website

The MkDocs site turns the keynote into a scrollable workshop, with a 25-minute presentation mode and a resources page. Sound and narration are optional; the site works as a static GitHub Pages project.

```sh
python -m pip install -r requirements.txt
mkdocs build --strict
mkdocs serve
```

Pushes to `main` run `.github/workflows/pages.yml` to build and deploy the site using GitHub Pages' Actions source. The scene model is in `theme/scenes.yml`; `hooks.py` builds a clean public presentation script from the private notes in `content/speakernotes.md` (outside `docs/`, so they are never published). The artwork brief lives in `content/art-prompts.md`.
