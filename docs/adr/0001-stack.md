# ADR 0001: React + Vite + TypeScript + Capacitor, no backend

Date: 2026-12-05. Status: Accepted.

## Context

One codebase must ship as an Android APK and as a PWA for iPhone and the web. Solo owner on Windows. Low-end phones. APK under 15 MB. Zero running cost.

## Options

1. React + Vite + TypeScript, Capacitor for Android.
2. Preact instead of React (about 50 KB smaller).
3. Flutter or React Native (true native apps).
4. Plain TypeScript with no framework.

## Decision

Option 1. Capacitor 8 (minSdk 24, target/compile SDK 36, JDK 21). No backend.

## Why

- React is widely known; help and hiring are easy. The bundle is still small (132 KB gzip total, including cards).
- Capacitor reuses the same web build for the APK. Flutter or React Native would need a second app for the PWA.
- Preact is a fine swap later if size matters: `preact/compat` makes it mostly drop-in.
- No backend means no cost, no data protection exposure, and offline by default.

## Consequences

- The APK uses the phone's Android System WebView. Very old WebViews may lack some APIs; all platform calls fail soft.
- Capacitor needs Android Studio Otter (2025.2.1+), JDK 21 and Node 22 on the owner's machine.
- No React plugin for Vite: the built-in esbuild handles TSX. Dev server does full reloads, not hot refresh. Fewer dependencies.
