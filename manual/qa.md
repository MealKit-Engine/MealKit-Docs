# Testing with MkQA

MkQA is the testing tool: it shows a game's bug reports, crash reports and replays, runs its tests and keeps what each build did. Install it on MkManager's **Tools** page ({doc}`manager`), then open it from there, from a project's **More > Open with Tool**, or from the editor's **Tools** menu. **Help > Manual** (`Shift+F1`) in MkQA opens this page.

## Your first test

1. Open **Tests**, press **New Test...** and keep the kind **Gameplay test**. Give it a name and a length (`5s` or a number of ticks). The bot plays, unless you name an input recording in `tests/`.
2. Under **Checks**, say what must be true: a time, a field of the game's state (**...** lists them with their values) and the value it must have. Press **+**.
3. Press **Run**. When the game isn't built yet, MkQA asks to **Build and Run**. **Build Log** shows what the build prints; when a build fails, it opens by itself. Screen checks and scene pictures don't need the game built, so a run of only those doesn't ask.

The format of the file behind it, `tests/<name>.scenario`, is in {doc}`game_code`.

## When a test fails

The failing check is marked in the list of checks, with the value the game had. **Open at Tick** opens the editor, plays the test up to the first failing check and pauses there (engine 0.9.75). When the bot plays the test, MkQA first runs it once more to record what the bot did.

The list keeps each test's last outcome when you close MkQA. A result from before the code changed says **older build**; run the test again to see how it is now.

A screen check or a scene picture needs another tool (MkUI or MkRender). Without it the test **can't run**, which is not counted as a failure in the window, and **Install** on the test gets the tool through MkManager. On the command line it still fails the run.

(mkqa-reports)=
## Bug reports, crashes and replays

Press `F9` in the game to save a bug report. **Reports** lists them with crashes and finished matches. **Open in Editor** plays the report's recording and pauses where it was made, and **Save as Scenario** turns it into a test. See {ref}`Working on reports as a team <reports-as-a-team>`. Crash reports of shipped games: {doc}`building_and_shipping`.

## More

Suites, variants, random input, the multiplayer test, finding the change that broke a test and running tests without a window are under {ref}`Scenario tests <tests-in-mkqa>`.
