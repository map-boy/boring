# Security policy

## Report a problem

Please do not open a public issue for security or child-safety problems.
Use GitHub's private vulnerability reporting on this repository
(Security tab > Report a vulnerability). Expect a reply within 7 days.

Report:
- A card that breaks the hard content limits, especially in the children or mixed room.
- A way to reach spicy or couples cards when children or elders are marked present.
- Any network call, tracking, or data leaving the phone.
- Supply-chain issues in dependencies.

## Supported versions

Only the latest release gets fixes.

## Design facts

- No backend, no accounts, no network requests at runtime.
- Only settings and player names are stored, in the phone's local storage.
- A Content-Security-Policy in `index.html` blocks third-party scripts and connections.
- Release signing keys are never committed. See docs/HOSTING_GUIDE.md.
