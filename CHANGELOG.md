# CHANGELOG

## 1.5.0

This release has 1 new feature, 4 fixes and 2 documentation changes. 11 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **commands:** add `Request a feature` and `Start a discussion`

### Fixed

- **folder-map:** keep the listed items in place when nothing changed
- **settings:** never save the defaults over settings that could not be read
- **notices:** keep plugin notices until read, close update notice on any button
- **manifest:** give manifest.json the README's one-line description

### Documentation

- add .env.example with every key of .env
- **changelog:** link issue references

## 1.4.0

This release has 1 new feature, 1 fix, 1 improvement and 14 documentation changes. 11 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **settings:** link the update notice straight to the repository changelog

### Fixed

- **navigator-bar:** keep the bottom bar under the last line on Obsidian 1.16

### Improved

- **overscroll:** listen to the wheel passively except while swallowing momentum

### Documentation

- **agents:** note the CI release and its toolkit preflight
- say properties instead of frontmatter in the README
- rewrite the README for its four audiences
- record the hero film of stepping through a folder
- build the documentation site from the demo vault
- mark the package name as code
- name the dependency check in the gate
- **readme:** add the missing comma to the Debugging section
- write the remaining command names as code
- write bare command names as code
- write command names as one code span
- **demo-vault:** show command names as code in the demo notices
- say the Open demo vault command is desktop-only
- record how the delete command waits for Obsidian's own reaction

## 1.3.0

This release has 2 new features, 1 fix and 5 documentation changes. 8 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- delete the current file and go to the next item
- **navigator-bar:** open a step in a new tab on a mod-click or middle click

### Fixed

- **navigation:** land on the next item after Obsidian's own reaction to the deletion

### Documentation

- refresh the See also section
- use the plugin badge line in the README
- **changelog:** regroup the published release notes for readers
- make issue attachments optional and strongly encouraged
- link to the Obsidian resources page

## 1.2.0

This release has 1 new feature and 2 documentation changes. 4 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- add a Report a bug command

### Documentation

- **readme:** point bug reports at the Report a bug command
- add issue-filing instructions for AI agents

## 1.1.1

This release has 1 fix and 3 documentation changes. 5 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Fixed

- \[BUG\] Plugin clutters up console output on every Obsidian reload ([#1](https://github.com/mnaoumov/obsidian-sibling-notes/issues/1))

### Documentation

- clarify neighbouring files sorting support
- **readme:** combine related resources and plugin comparisons
- **readme:** add a Similar plugins section from a prior-art search

## 1.1.0

This release has 3 new features and 3 documentation changes. 3 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- show Up as a folder-up icon everywhere
- put the top navigator bar above the inline title and properties
- open the next or previous item by scrolling past a note's edge

### Documentation

- shorten the debugging section
- **readme:** lead the Debugging section with `Advanced Debug Mode`
- link the changelog and point the installation at the community directory listing

## 1.0.0

This release has 4 new features, 1 fix and 4 documentation changes. 5 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- show the folder map from the navigator bar
- open a subfolder as a virtual folder note
- show a navigator bar above and below the note
- step through a folder in File explorer order

### Fixed

- **folder-map-sheet:** give the bottom sheet a single header row

### Documentation

- add the desktop and mobile screenshots and the README gallery
- finish the demo vault and README, and enforce 100% coverage
- mark plugin names as code
- record the approved design and internals in AGENTS.md
