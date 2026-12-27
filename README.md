# Sibling Notes

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-sibling-notes)](https://github.com/mnaoumov/obsidian-sibling-notes/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27sibling-notes%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/sibling-notes) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-sibling-notes?label=Obsidian)](https://github.com/mnaoumov/obsidian-sibling-notes/blob/main/manifest.json) [![CI](https://img.shields.io/github/actions/workflow/status/mnaoumov/obsidian-sibling-notes/ci.yml?branch=main&label=CI)](https://github.com/mnaoumov/obsidian-sibling-notes/actions/workflows/ci.yml) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-sibling-notes)

Steps through the notes of a folder in File explorer order, with a navigator bar above and below each note.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-sibling-notes/blob/HEAD/images/films/step-through-folder.mp4"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/mnaoumov/obsidian-sibling-notes/HEAD/images/films/step-through-folder.png"><img src="images/films/step-through-folder.gif" alt="Next opens the next note of the folder, the folder map marks where each button goes, and Home lands on a subfolder shown as a view of what it holds" width="600"></picture></a>

<!-- markdownlint-enable MD033 -->

- Previous and next, first and last, a page at a time, and up to the parent folder, as buttons and as commands.
- The order the File explorer shows, including a custom-sort plugin's order.
- A subfolder is an item like any note: landing on it opens a view of what it holds, with its folder note.
- A folder map that lists the whole folder and marks where each button goes.
- Scroll past the end of a note to open the next one, if you turn it on.

## Quick start

1. Install the plugin from [the official Community Plugins repository](https://community.obsidian.md/plugins/sibling-notes) and enable it.
2. Open any note in a folder: the navigator bar above it shows its position, such as `3 / 12`, and its Next button opens the next item.

The documentation is an interactive demo vault, with buttons that open the walkthrough notes, run the commands and flip the settings. You can open it by:

1. [Browsing it online](https://mnaoumov.dev/obsidian-sibling-notes/), with nothing installed.
2. Running the `Sibling Notes: Open demo vault` command, on desktop.
3. Downloading `sibling-notes-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-sibling-notes/releases).

## Feature tour

### Folder navigation

A folder of notes is often meant to be read in order: the chapters of a book, the lessons of a course, the days of a trip. Every step is a command you can bind a hotkey to: previous and next, first and last, a page up or down, up to the parent folder and into a subfolder. The **Delete and go to next** command deletes the current file and opens the next item, through Obsidian's own prompt and trash settings.

More: [Folder navigation](https://mnaoumov.dev/obsidian-sibling-notes/guides/folder-navigation/), [Delete and go to next](https://mnaoumov.dev/obsidian-sibling-notes/guides/delete-and-go-to-next/)

### Navigator bar

A bar above the note and another below it carry every step as a button, with the position between Previous and Next, in Live Preview, Source mode and Reading view. A mod-click or a middle click opens the step in a new tab, and either bar can be hidden.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-sibling-notes/blob/HEAD/images/screenshots/screenshot-desktop-4.png"><img src="images/screenshots/screenshot-desktop-4.png" alt="Pin the map to the side panel, and a bar below the note" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Navigator bar](https://mnaoumov.dev/obsidian-sibling-notes/guides/navigator-bar/)

### Virtual folder note

Landing on a subfolder opens a view, not a file, that lists what the folder holds and shows its folder note. The folder note is found the way your folder-notes plugin is set up, or as a note inside or beside the folder.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-sibling-notes/blob/HEAD/images/screenshots/screenshot-desktop-3.png"><img src="images/screenshots/screenshot-desktop-3.png" alt="A subfolder opens as a view of what it holds" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Virtual folder note](https://mnaoumov.dev/obsidian-sibling-notes/guides/virtual-folder-note/)

### Folder map

The map lists the whole folder, marks the note you are on, and marks where each button of the bar would take you. It is a popover on desktop and a sheet on mobile, and it can be pinned to the side panel.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-sibling-notes/blob/HEAD/images/screenshots/screenshot-desktop-2.png"><img src="images/screenshots/screenshot-desktop-2.png" alt="The folder map shows where each button goes" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Folder map](https://mnaoumov.dev/obsidian-sibling-notes/guides/folder-map/)

### Scroll past the edge

Keep scrolling past the bottom to open the next item, or past the top to open the previous one, once you turn it on. A labelled strip shows how far to go and what opens, a fling that reaches the end never carries you on, and on a touch screen it is a pull released to open.

More: [Scroll past the edge](https://mnaoumov.dev/obsidian-sibling-notes/guides/scroll-past-the-edge/)

## Documentation

- [Documentation](https://mnaoumov.dev/obsidian-sibling-notes/): the demo vault as a website, one guide per feature.
- [Settings](https://mnaoumov.dev/obsidian-sibling-notes/guides/settings/): every setting.
- [Screenshots](https://github.com/mnaoumov/obsidian-sibling-notes/tree/HEAD/images/screenshots): desktop and mobile.
- [Debugging](https://mnaoumov.dev/obsidian-lib/guides/debugging/): debug messages for this plugin (id: `sibling-notes`) are hidden by default.
- [Changelog](https://github.com/mnaoumov/obsidian-sibling-notes/blob/HEAD/CHANGELOG.md)
- [Contributing](https://github.com/mnaoumov/obsidian-sibling-notes/blob/HEAD/CONTRIBUTING.md)
- [Beta versions](https://github.com/mnaoumov/obsidian-sibling-notes/releases): install the latest beta with [BRAT](https://community.obsidian.md/plugins/obsidian42-brat), by clicking [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-sibling-notes).

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

| Plugin | Features | How `Sibling Notes` differs |
| --- | --- | --- |
| [`Article Navigator`](https://community.obsidian.md/plugins/article-navigator) | Previous/next/see-also links from properties (the YAML frontmatter at the top of the note); inline cards or floating buttons; reciprocal links kept in sync | Same previous/next-bar goal; the sequence is the folder's File explorer order, with no properties to fill in |
| [`Book Simulator`](https://github.com/tu2-atmanand/obsidian-book-simulator) | Unlisted; continuous folder/subfolder book; folder browser | Same folder-reading goal; one editable note at a time instead of one joined view |
| [`Continuous Mode`](https://community.obsidian.md/plugins/continuous-mode) | Continuous tab-group/folder reading; Scrivenings-style view | Same folder-reading goal; one editable note at a time instead of one joined view |
| [`Current Folder Notes`](https://community.obsidian.md/plugins/current-folder-notes-pamphlet) | Side pane listing the current folder's notes; title filters; chapter-number sort; headings outline | Same folder-listing goal as its pane; adds previous/next bars and commands; follows File explorer order |
| [`Explorer Stepper`](https://community.obsidian.md/plugins/explorer-stepper) | Previous/next by name; skips subfolders | Same sequential-navigation goal; follows File explorer order and enters subfolders |
| [`Folder Reader`](https://community.obsidian.md/plugins/folder-reader) | Continuous reading of all folder notes in name order | Same folder-reading goal; one editable note at a time instead of one joined view |
| [`Folder Tabulation`](https://community.obsidian.md/plugins/folder-tabulation) | Previous/next commands and view-header buttons; looping; open in the same tab, a new tab, a split or a window; focuses a file already open | Same sequential-navigation goal; adds top/bottom bars, folder map and virtual folder notes; stops at the ends instead of looping |
| [`Hierarchy Navigator`](https://community.obsidian.md/plugins/hierarchy-navigator) | Per-note parent, sibling and child listing | Same folder-context goal; steps through notes instead of showing all neighbors |
| [`Neighbouring Files`](https://community.obsidian.md/plugins/neighbouring-files) | Previous/next commands using the File explorer's built-in sort mode; folder navigation; looping; adjacent folders; mobile button and gestures | Same sequential-navigation goal; adds top/bottom note bars, folder map and virtual folder notes; reads custom-sort plugins' explorer order |
| [`Note Chain`](https://community.obsidian.md/plugins/note-chain) | Manually linked note chains; chain-based File explorer sort | Same previous/next goal over another sequence; follows the File explorer's existing order |
| [`Note Navigator`](https://community.obsidian.md/plugins/note-navigator) | Previous/next folder/vault commands; delete-and-open-next review workflow | Same sequential-navigation and delete-and-open-next goal; adds bars, map and virtual folder view; deletes through Obsidian's own prompt and trash settings |
| [`Page Flow`](https://community.obsidian.md/plugins/page-flow) | Page-by-page reading; next file at note end; keyboard triage | Same next-file-at-the-end goal; adds buttons, commands and pull-past-edge navigation |
| [`Playdown`](https://community.obsidian.md/plugins/playdown) | Manual note playlists; progress and reading mark | Same sequential-reading goal over another sequence; a folder with no playlist to build |
| [`Quick Explorer`](https://community.obsidian.md/plugins/quick-explorer) | Title-bar path menus; previous/next folder commands | Same sequential-navigation goal; adds top/bottom buttons and a folder map |
| [`textFlow`](https://community.obsidian.md/plugins/textflow) | Editable joined flows built from folders, tags, properties, queries or bookmarks; two-way sync | Same folder-reading goal; one note at a time, with nothing copied or synced |

Sorting verified on 2026-10-27: `Neighbouring Files` 1.2.3 reads the File explorer's selected name/date sort mode and sorts the folder's files itself. It does not read custom orders supplied by plugins that patch `getSortedFolderItems`; `Sibling Notes` reads that method's result. See the [upstream navigator source](https://github.com/FabianUntermoser/obsidian-neighbouring-files-plugin/blob/1.2.3/src/NeighbouringFileNavigator.ts).

Last searched for similar plugins on 2026-11-22.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-sibling-notes/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the `Sibling Notes: Report a bug` command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in. `Sibling Notes: Request a feature` opens the feature request form with the plugin version filled in, and `Sibling Notes: Start a discussion` opens a new question in the repository's Discussions.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-sibling-notes/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
