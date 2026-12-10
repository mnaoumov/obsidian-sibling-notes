/**
 * @file
 *
 * Records the README's hero film: the walkthrough folder `Materials/01 Folder navigation` stepped through with the
 * navigator bar. `Chapter 1`, Next to `Chapter 2`, the folder map with the Next button's target marked, Home to the
 * `Appendix` subfolder's virtual folder note, and `Chapter 1` again.
 *
 * It writes PNG frames and a manifest into `demo-films/step-through-folder/` through `startFilm()`, and
 * `npm run capture:films` then encodes them into `images/films/` with `encode-demo-films`. The frames are ignored by
 * git; the GIF, the MP4 and the poster are committed.
 *
 * **The film ends on the frame it began with**, so the GIF does not jump when it repeats: the last step opens
 * `Chapter 1` again the way the first did, and parks the pointer. `encode-demo-films --loop=fail` refuses the film
 * otherwise. The status bar is hidden, because its counts are not part of the story and can lag a frame behind.
 *
 * Excluded from `npm run test:integration` by its file name, and routed by file to the `capture-films:desktop`
 * project in `scripts/vitest-config.ts`, which opens a copy of the demo vault.
 */

import { startFilm } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-recorder';
import { join } from 'node:path';
import process from 'node:process';
import {
  applyObsidianTheme,
  captureObsidianScreenshot,
  evalInObsidian,
  pollInObsidian,
  readPngDimensions
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  beforeAll,
  describe,
  expect,
  it
} from 'vitest';

import { areAllLinksResolved } from '../test-helpers/screenshot-stages.test.helper.ts';

/**
 * The part of Electron's `BrowserWindow` the film sizes the window with.
 */
interface ElectronBrowserWindow {
  readonly setContentSize: (width: number, height: number) => void;
}

/**
 * Electron's remote module, which reaches the main-process window from the renderer.
 */
interface ElectronRemote {
  readonly getCurrentWindow: () => ElectronBrowserWindow;
}

/**
 * The desktop renderer's window, which can load Electron's remote module.
 */
interface ElectronWindow extends Window {
  readonly require: (id: '@electron/remote') => ElectronRemote;
}

/**
 * The README film shape: 1200x720 CSS pixels, shown at width 600.
 */
const WIDTH_IN_PIXELS = 1200;
const HEIGHT_IN_PIXELS = 720;

const FILMS_DIRECTORY = join(process.cwd(), 'demo-films');
const FILM_NAME = 'step-through-folder';

const FOLDER = 'Materials/01 Folder navigation';
const FIRST_NOTE_PATH = `${FOLDER}/Chapter 1.md`;

const POPOVER_SELECTOR = '.sibling-notes-folder-map-popover';
const VIRTUAL_FOLDER_NOTE_VIEW_TYPE = 'sibling-notes-virtual-folder-note';

/**
 * A render settle: a poll can say the state behind a frame has arrived, never that its pixels have.
 */
const SETTLE_DELAY_IN_MILLISECONDS = 900;

const WAIT_TIMEOUT_IN_MILLISECONDS = 60_000;

beforeAll(async () => {
  await applyObsidianTheme({ theme: 'dark', vaultPath: vaultPath() });
  await evalInObsidian({
    async callback({ app, heightInPixels, lib, widthInPixels }): Promise<void> {
      /*
       * The capture pins its viewport only for the length of the frame, so a window of any other size lays the
       * explorer out twice: once when it is staged and again when it is shot.
       */
      const RESIZE_SETTLE_DELAY_IN_MILLISECONDS = 500;
      const browserWindow = (activeWindow as ElectronWindow).require('@electron/remote').getCurrentWindow();

      // The window's viewport and its content size differ by a border, which the second call takes off.
      browserWindow.setContentSize(widthInPixels, heightInPixels);
      await sleep(RESIZE_SETTLE_DELAY_IN_MILLISECONDS);
      browserWindow.setContentSize(
        2 * widthInPixels - activeWindow.innerWidth,
        2 * heightInPixels - activeWindow.innerHeight
      );
      await lib.waitUntil({
        message: 'the window to take the frame size',
        predicate: () => activeWindow.innerWidth === widthInPixels && activeWindow.innerHeight === heightInPixels
      });

      // Each note opens with its own `# H1`, so the inline title would print every name twice.
      // Set through the harness rather than `vault.setConfig`, so a late `vault.reloadConfig` cannot undo it.
      await lib.useVaultConfig({ values: { showInlineTitle: false } });
      app.workspace.rightSplit.collapse();
      activeDocument.querySelector<HTMLElement>(':scope .status-bar')?.setCssStyles({ display: 'none' });
    },
    input: { heightInPixels: HEIGHT_IN_PIXELS, widthInPixels: WIDTH_IN_PIXELS },
    vaultPath: vaultPath()
  });
  await pollInObsidian({
    poll: areAllLinksResolved,
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the metadata cache never resolved every note',
    until: (isResolved: boolean): boolean => isResolved,
    vaultPath: vaultPath()
  });
});

describe('desktop demo film', () => {
  it('step-through-folder - step through a folder with the navigator bar', async () => {
    await openFirstNote();

    const film = await startFilm({ filmsFolder: FILMS_DIRECTORY, name: FILM_NAME, theme: 'dark' });

    await film.shot(await shoot(), { caption: 'A folder of notes, with a bar above each one', hold: 1.5 });

    await clickTopBarButton('next', 'Chapter 2 3 / 4');
    await film.shot(await shoot(), { caption: 'Next opens the next note in File explorer order', hold: 1.5 });

    expect(await openMapHoveringNext()).toBe('Chapter 2 -> Chapter 3');
    await film.shot(await shoot(), { caption: 'The folder map marks where each button goes', hold: 2 });

    await closeMap();
    await clickTopBarButton('home', 'Appendix 1 / 4');
    await film.shot(await shoot(), { caption: 'A subfolder opens as a view of what it holds', hold: 2 });

    await openFirstNote();
    await film.shot(await shoot(), { caption: 'A folder of notes, with a bar above each one', hold: 0.5 });

    const manifest = await film.finish();
    expect(manifest.frames).toHaveLength(5);
  });
});

/**
 * Clicks a top-bar button with a trusted click, then moves the pointer off it, and waits for the leaf to show the
 * button's target.
 *
 * @param action - The button's `data-action`.
 * @param expected - The title and the position the leaf shows afterwards, such as `Chapter 2 3 / 4`.
 */
async function clickTopBarButton(action: string, expected: string): Promise<void> {
  await evalInObsidian({
    async callback({ action: buttonAction, app, lib }): Promise<void> {
      const button = app.workspace.getMostRecentLeaf()?.view.containerEl.querySelector(
        `:scope .sibling-notes-navigator-bar[data-placement="top"] button[data-action="${CSS.escape(buttonAction)}"]`
      );
      if (!(button instanceof HTMLElement)) {
        throw new TypeError(`No top-bar ${buttonAction} button.`);
      }
      await lib.clickElement({ element: button });
      // The pointer would otherwise rest on the button, which the next note's bar puts in the same place.
      await lib.unhoverElement({ element: button });
      for (const el of activeDocument.querySelectorAll(':scope .tooltip')) {
        el.detach();
      }
    },
    input: { action },
    vaultPath: vaultPath()
  });
  await waitForLeaf(expected);
}

async function closeMap(): Promise<void> {
  await pollInObsidian({
    input: { popoverSelector: POPOVER_SELECTOR },
    poll({ popoverSelector }): boolean {
      return activeDocument.querySelector(popoverSelector) === null;
    },
    async start({ app, lib, popoverSelector }): Promise<void> {
      const nextButton = app.workspace.getMostRecentLeaf()?.view.containerEl.querySelector(
        ':scope .sibling-notes-navigator-bar[data-placement="top"] button[data-action="next"]'
      );
      if (nextButton instanceof HTMLElement) {
        await lib.unhoverElement({ element: nextButton });
      }
      if (activeDocument.querySelector(popoverSelector)) {
        await lib.pressKey({ key: 'Escape' });
      }
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the folder map never closed',
    until: (isClosed: boolean): boolean => isClosed,
    vaultPath: vaultPath()
  });
}

/**
 * Opens `Chapter 1` in Reading view in a fresh tab, with the other tabs closed, the walkthrough folder expanded in
 * the File explorer and every other folder collapsed.
 */
async function openFirstNote(): Promise<void> {
  await evalInObsidian({
    async callback({ app, folder, lib, notePath, popoverSelector }): Promise<void> {
      if (activeDocument.querySelector(popoverSelector)) {
        await lib.pressKey({ key: 'Escape' });
      }
      const explorerLeaf = app.workspace.getLeavesOfType('file-explorer')[0];
      if (explorerLeaf) {
        await explorerLeaf.loadIfDeferred();
        app.workspace.leftSplit.expand();
        await app.workspace.revealLeaf(explorerLeaf);
        const fileItems = Reflect.get(explorerLeaf.view, 'fileItems') as Record<string, unknown>;
        const expandedPaths = new Set([folder, 'Materials']);
        for (const [path, item] of Object.entries(fileItems)) {
          if (!(path !== '/' && typeof item === 'object' && item !== null && 'vChildren' in item)) {
            continue;
          }

          const setCollapsed = Reflect.get(item, 'setCollapsed') as (isCollapsed: boolean) => Promise<void>;
          await setCollapsed.call(item, !expandedPaths.has(path));
        }
      }
      const leaf = app.workspace.getLeaf('tab');
      await leaf.setViewState({ active: true, state: { file: notePath, mode: 'preview' }, type: 'markdown' });
      for (const otherLeaf of app.workspace.getLeavesOfType('markdown')) {
        if (otherLeaf !== leaf) {
          otherLeaf.detach();
        }
      }
      for (const otherLeaf of app.workspace.getLeavesOfType('sibling-notes-virtual-folder-note')) {
        otherLeaf.detach();
      }
      app.workspace.setActiveLeaf(leaf, { focus: true });
    },
    input: { folder: FOLDER, notePath: FIRST_NOTE_PATH, popoverSelector: POPOVER_SELECTOR },
    vaultPath: vaultPath()
  });
  await waitForLeaf('Chapter 1 2 / 4');
}

/**
 * Opens the folder map from the top bar and hovers the Next button, so the map marks Next's target.
 *
 * @returns The map's current item and its targeted item.
 */
async function openMapHoveringNext(): Promise<string> {
  await evalInObsidian({
    async callback({ app, lib }): Promise<void> {
      const containerEl = app.workspace.getMostRecentLeaf()?.view.containerEl;
      const mapButton = containerEl?.querySelector(':scope .sibling-notes-navigator-bar[data-placement="top"] button[data-action="map"]');
      if (!(mapButton instanceof HTMLElement)) {
        throw new TypeError('No top-bar map button.');
      }
      await lib.clickElement({ element: mapButton });
    },
    vaultPath: vaultPath()
  });
  const shown = await pollInObsidian({
    input: { popoverSelector: POPOVER_SELECTOR },
    poll({ popoverSelector }): string {
      const mapEl = activeDocument.querySelector(`${popoverSelector} .sibling-notes-folder-map`);
      if (!mapEl) {
        return '';
      }
      const container = mapEl;
      function readNames(selector: string): string {
        return Array.from(
          container.querySelectorAll(`:scope .sibling-notes-folder-map-item${selector} .sibling-notes-folder-map-item-name`),
          (el) => el.textContent
        ).join(', ');
      }
      return `${readNames('.is-active')} -> ${readNames('.is-targeted')}`;
    },
    async start({ app, lib, popoverSelector }): Promise<void> {
      await lib.waitUntil({
        message: 'the folder map to open',
        predicate: () => activeDocument.querySelector(popoverSelector) !== null
      });
      const nextButton = app.workspace.getMostRecentLeaf()?.view.containerEl.querySelector(
        ':scope .sibling-notes-navigator-bar[data-placement="top"] button[data-action="next"]'
      );
      if (nextButton instanceof HTMLElement) {
        await lib.hoverElement({ element: nextButton });
      }
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the folder map never marked the Next target',
    until: (value: string): boolean => value.endsWith('-> Chapter 3'),
    vaultPath: vaultPath()
  });
  await settle();
  return shown;
}

async function settle(): Promise<void> {
  await evalInObsidian({
    async callback({ settleDelayInMilliseconds }): Promise<void> {
      await sleep(settleDelayInMilliseconds);
    },
    input: { settleDelayInMilliseconds: SETTLE_DELAY_IN_MILLISECONDS },
    vaultPath: vaultPath()
  });
}

async function shoot(): Promise<Uint8Array> {
  const bytes = await captureObsidianScreenshot({
    heightInPixels: HEIGHT_IN_PIXELS,
    vaultPath: vaultPath(),
    widthInPixels: WIDTH_IN_PIXELS
  });

  expect(readPngDimensions(bytes)).toStrictEqual({
    heightInPixels: HEIGHT_IN_PIXELS,
    widthInPixels: WIDTH_IN_PIXELS
  });

  return bytes;
}

function vaultPath(): string {
  return getTemporaryVault().path;
}

/**
 * Waits until the most recent leaf shows the expected note or virtual folder note with its top bar's position, then
 * settles.
 *
 * @param expected - The leaf's title and its top bar's position, such as `Chapter 2 3 / 4`.
 */
async function waitForLeaf(expected: string): Promise<void> {
  await pollInObsidian({
    input: { virtualFolderNoteViewType: VIRTUAL_FOLDER_NOTE_VIEW_TYPE },
    poll({ app, virtualFolderNoteViewType }): string {
      const view = app.workspace.getMostRecentLeaf()?.view;
      if (!view) {
        return '';
      }
      const position = view.containerEl.querySelector(':scope .sibling-notes-navigator-bar[data-placement="top"] .sibling-notes-navigator-bar-position')
        ?.textContent ?? '';
      if (view.getViewType() === virtualFolderNoteViewType) {
        const folderNoteText = view.containerEl.querySelector(':scope .sibling-notes-virtual-folder-note-folder-note-body')?.textContent ?? '';
        const title = view.containerEl.querySelector(':scope .sibling-notes-virtual-folder-note-title')?.textContent ?? '';
        return folderNoteText.includes('The folder note of') && position ? `${title} ${position}` : '';
      }
      const heading = view.containerEl.querySelector(':scope .markdown-preview-view h1')?.textContent ?? '';
      return heading && position ? `${heading} ${position}` : '';
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: `the leaf never showed ${expected}`,
    until: (value: string): boolean => value === expected,
    vaultPath: vaultPath()
  });
  await settle();
}
