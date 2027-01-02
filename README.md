# MealKit Engine documentation

Source of the documentation for the [MealKit Engine](https://github.com/MealKit-Engine/MealKit).
Sphinx + MyST (Markdown). English is the source language; Korean is a gettext translation in `locale/ko/LC_MESSAGES/`.

> **Beta (v0.x).** MealKit is under active development: APIs and file formats may change between versions, and projects are moved forward with the upgrade tool. Feedback and bug reports are welcome.

## Build locally

```bat
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python tools\build.py html      :: _build\html\en\index.html, _build\html\ko\index.html
.venv\Scripts\python tools\build.py check --engine ..\MealKit
```

- On Linux the same commands are `python3 -m venv .venv`, `.venv/bin/python tools/build.py html` and `.venv/bin/python tools/build.py check --engine ../../MealKit`.
- `tools\build.py` also has `gettext` (rebuild the message catalogs).
- After editing a page: `tools\build.py update`, then translate the new (empty) and changed (fuzzy) messages in the `.po` files.
- `check` builds both languages with warnings as errors, fails on untranslated, fuzzy or leftover messages,
  and compares `ENGINE_VERSION` with the engine's `VERSION` (MAJOR.MINOR).
- `tools\build.py linkcheck` checks external links.

## Partly translated languages

Japanese, Simplified and Traditional Chinese, Spanish, French, German and Brazilian Portuguese have the front page and
"Getting started" (machine translated, not yet checked by native speakers); every other page is English in those builds.
`check` builds them but doesn't require them to be up to date: after `update`, `tools/build.py status` lists the messages
that are missing or outdated (they show in English meanwhile). To translate more pages, add them to `STARTED` in
`tools/build.py` and run `update`. The pages are published only once each language has a Read the Docs project.

## Branches

There is only `main`, which describes the current engine (`ENGINE_VERSION` = the engine's current MINOR).
Older versions are not kept; the 0.4 documentation is the tag `docs-0.4`. MealKit is a 0.x beta until 1.0. From 1.0 each engine MINOR gets a branch of its own (`1.0`, `1.1`): engine messages then link to `/en/<MAJOR.MINOR>/`. A Read the Docs build is configured in `.readthedocs.yaml` (one project for English, one for the Korean translation), and `.github/workflows/docs.yml` runs the checks in CI.

## License

Documentation: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Code examples in the documentation: MIT. See `LICENSE.md`.
