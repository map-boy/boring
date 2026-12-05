# assets

Source artwork.

- `icon.svg` (rounded) and `icon-maskable.svg` (safe zone) make the PWA icons in `public/icons`.
- `logo.png` (1024x1024, transparent) makes the Android launcher icons and splash screen:
  `npx @capacitor/assets generate --android --iconBackgroundColor '#0e1726' --splashBackgroundColor '#0e1726'`
  The release workflow runs this automatically.
