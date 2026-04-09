# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-04-08

### Added

- Core Tetris gameplay with 7 standard tetrominoes
- SRS (Super Rotation System) wall kicks
- 7-bag randomizer for fair piece distribution
- Scoring system: Single (100), Double (300), Triple (500), Tetris (800) × level
- Soft drop (1pt/cell) and hard drop (2pt/cell) scoring
- Level progression every 10 lines with increasing gravity
- Lock delay (500ms) with up to 15 movement resets
- Ghost piece preview showing drop destination
- Hold piece functionality (once per drop)
- Next piece preview (3 pieces)
- Dark theme UI with game board, score panel, hold/next displays, controls reference
- HTML5 Canvas rendering at 60fps via requestAnimationFrame
- Keyboard controls (arrow keys, Space, Z, C, Escape)
- localStorage persistence for high scores and settings
- Pause/resume functionality
- Accessibility: ARIA labels, screen reader announcements, keyboard focus management
- 150 unit and component tests with Vitest
- Architecture Decision Records (ADR-001, ADR-002)
- Comprehensive documentation (README, architecture overview, requirements)
