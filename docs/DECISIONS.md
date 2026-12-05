# Decisions and assumptions

Where the brief was unclear, the choice made and why. Newest last. Change any of these by editing the code and this file.

| # | Date | Decision | Why |
|---|---|---|---|
| D-001 | 2026-12-05 | CI failure after PR #7: root cause was Dependabot bumping TypeScript to 7 while typescript-eslint 8 supports TypeScript below 6.1 (`npm ERESOLVE`). The owner's revert + lockfile + "ignore majors" fixes the cause. Major bumps for GitHub Actions are now ignored too; 5 open major-bump PRs closed. Majors are upgraded by hand when tested. | Never let a bot merge a breaking toolchain change. |
| D-002 | 2026-12-05 | The build environment cannot install npm packages, so no new npm dependency is added (it would break `npm ci` against the committed lockfile). Accessibility checks are written as Playwright assertions instead of axe-core; coverage uses Node's built-in test coverage. | Keeps CI reproducible from the lockfile. |
| D-003 | 2026-12-05 | The owner's computer was not connected to this session, so the adb install on the phone could not be done from here. APKs are built by the release workflow (which runs the project's own Gradle wrapper on Linux); `scripts/android.ps1` does the same on Windows with `gradlew.bat` and installs with adb. | Only the owner's machine can reach the phone. |
