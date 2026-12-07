# 0004. Material 3 as the design system

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

A consistent, accessible visual language is easier to build and maintain than a fully custom one, especially for a developer new to UI design.

## Decision

Follow **Material 3 (Material You)** for colours, typography, spacing, shapes and components. **The implementation library is still to be chosen**, and will be recorded in a new decision record when it is.

## Alternatives considered

- **Fully custom design:** Maximum uniqueness, but much more design work and more chance of inconsistency.
- **Other design systems (e.g. shadcn/ui's default style, Apple HIG-inspired):** Viable, but the author prefers Material 3.

## Consequences

- Design choices (colour roles, type scale, elevation, components) should refer to the Material 3 guidelines.
- The chosen library must work with Next.js Server Components and Tailwind (see [0001](0001-nextjs-app-router.md)). Options include Material Web components, MUI, or Tailwind-based M3 tokens.
- Until a library is chosen, avoid building many custom components that may need rework.
