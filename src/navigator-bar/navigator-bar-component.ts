import type {
  App,
  MarkdownEditView,
  PaneType
} from 'obsidian';

import { ComponentEx } from '@mnaoumov/obsidian-lib/components/component-ex';
import { MonkeyAroundComponent } from '@mnaoumov/obsidian-lib/components/monkey-around-component';
import { invokeAsyncSafely } from '@mnaoumov/typescript-lib/async';
import { ViewType } from '@obsidian-typings/obsidian-public-latest/implementations';
import {
  debounce,
  MarkdownView
} from 'obsidian';

import type { FolderMapComponent } from '../folder-map/folder-map-component.ts';
import type { NavigationAction } from '../navigation/navigation-action.ts';
import type { SiblingNavigator } from '../navigation/sibling-navigator.ts';

import { getFileExplorerView } from '../navigation/folder-sequence.ts';
import {
  VIRTUAL_FOLDER_NOTE_VIEW_TYPE,
  VirtualFolderNoteView
} from '../virtual-folder-note/virtual-folder-note-view.ts';
import {
  NavigatorBar,
  NavigatorBarPlacement
} from './navigator-bar.ts';

/**
 * Which bars show.
 */
export interface NavigatorBarVisibility {
  readonly showBottomBar: boolean;
  readonly showTopBar: boolean;
}

interface NavigatorBarComponentConstructorParams {
  readonly app: App;
  readonly folderMapComponent: FolderMapComponent;
  readonly getVisibility: () => NavigatorBarVisibility;
  readonly siblingNavigator: SiblingNavigator;
}

interface ViewBars {
  readonly bottom: NavigatorBar;
  readonly top: NavigatorBar;
}

const REFRESH_DELAY_IN_MILLISECONDS = 50;

/**
 * The space below the bottom bar in the editor: the scroll-past-end space the editor would otherwise put above it.
 */
const SCROLL_PAST_END_CSS_PROPERTY = '--sibling-notes-scroll-past-end';
const NO_PADDING = '0px';

/**
 * Marks an editor's `.cm-sizer` while the bottom bar is in it, so the stylesheet moves the scroll-past-end space
 * that Obsidian 1.16 and later set through CSS alone.
 */
const BOTTOM_BAR_IN_EDITOR_CSS_CLASS = 'sibling-notes-bottom-bar-in-editor';

/**
 * Marks an editor's `.cm-sizer` while either bar is in it, so the stylesheet keeps the bars above the embedded
 * backlinks' grid row in Obsidian 1.16 and later.
 */
const NAVIGATOR_BAR_IN_EDITOR_CSS_CLASS = 'sibling-notes-navigator-bar-in-editor';

/**
 * Puts a navigator bar above and below every open note, and keeps them current.
 *
 * Placement follows Obsidian's own inline title, properties and embedded backlinks, which a Markdown view
 * moves between its editor and its Reading view on every mode switch. The top bar comes before the inline
 * title and the properties, as it does in the virtual folder note, and the bottom bar right after the last line:
 *
 * - In the editor, the bars are children of `.cm-sizer`: the top bar its first child, the bottom bar right after
 *   `.cm-contentContainer`. The editor puts its scroll-past-end space on the content's bottom padding, so that
 *   space is moved below the bottom bar, keeping the bar right under the last line. Up to 1.15 the editor writes
 *   that padding inline from `updateBottomPadding`, which is patched. From 1.16 it is CSS alone
 *   (`--editor-bottom-space` on `.cm-sizer`), so the sizer is marked and the stylesheet moves the space.
 * - In Reading view, the top bar starts the renderer's header section and the bottom bar starts its footer
 *   section. Either section is re-measured after a change, because the renderer lays sections out by their
 *   measured heights.
 */
export class NavigatorBarComponent extends ComponentEx {
  private readonly app: App;
  private readonly bars = new Map<MarkdownView, ViewBars>();
  private readonly folderMapComponent: FolderMapComponent;
  private readonly getVisibility: () => NavigatorBarVisibility;
  private isEditViewPatched = false;
  private isFileExplorerViewPatched = false;
  private readonly monkeyAroundComponent = new MonkeyAroundComponent();
  private readonly requestRefresh = debounce(() => {
    this.refresh();
  }, REFRESH_DELAY_IN_MILLISECONDS);

  private readonly siblingNavigator: SiblingNavigator;

  public constructor(params: NavigatorBarComponentConstructorParams) {
    super();
    this.app = params.app;
    this.folderMapComponent = params.folderMapComponent;
    this.getVisibility = params.getVisibility;
    this.siblingNavigator = params.siblingNavigator;
  }

  public override onload(): void {
    this.addChild(this.monkeyAroundComponent);

    this.monkeyAroundComponent.registerMethodPatch({
      $object: MarkdownView.prototype,
      methodName: 'setMode',
      patchHandler: async ({ fallback, originalThis }) => {
        await fallback();
        this.placeBars(originalThis);
      }
    });

    const { vault, workspace } = this.app;
    this.registerEvent(workspace.on('layout-change', this.requestRefresh));
    this.registerEvent(workspace.on('file-open', this.requestRefresh));
    this.registerEvent(workspace.on('active-leaf-change', this.requestRefresh));
    this.registerEvent(vault.on('create', this.requestRefresh));
    this.registerEvent(vault.on('delete', this.requestRefresh));
    this.registerEvent(vault.on('rename', this.requestRefresh));
    this.register(() => {
      this.requestRefresh.cancel();
    });

    workspace.onLayoutReady(() => {
      this.refresh();
    });
  }

  public override onunload(): void {
    for (const [view, viewBars] of this.bars) {
      this.removeBars(view, viewBars);
    }
  }

  /**
   * Adds, places and updates the bars of every open note, drops the bars of notes that are gone, and
   * refreshes every open virtual folder note and folder map.
   */
  public refresh(): void {
    const views = new Set<MarkdownView>();
    for (const leaf of this.app.workspace.getLeavesOfType(ViewType.Markdown)) {
      if (leaf.view instanceof MarkdownView) {
        views.add(leaf.view);
      }
    }

    for (const [view, viewBars] of this.bars) {
      if (!views.has(view)) {
        this.removeBars(view, viewBars);
      }
    }

    this.patchFileExplorerView();

    for (const view of views) {
      this.patchEditView(view.editMode);
      const viewBars = this.getOrCreateBars(view);
      this.placeBars(view);
      this.updateBars(view, viewBars);
    }

    for (const leaf of this.app.workspace.getLeavesOfType(VIRTUAL_FOLDER_NOTE_VIEW_TYPE)) {
      if (leaf.view instanceof VirtualFolderNoteView) {
        leaf.view.refresh();
      }
    }

    this.folderMapComponent.refresh();
  }

  private getOrCreateBars(view: MarkdownView): ViewBars {
    let viewBars = this.bars.get(view);
    if (!viewBars) {
      const { folderMapComponent, siblingNavigator } = this;
      const params = {
        onAction(action: NavigationAction, paneType: boolean | PaneType): void {
          invokeAsyncSafely(() => siblingNavigator.navigate(action, { item: view.file, leaf: view.leaf, paneType }));
        },
        onHover(action: NavigationAction | null): void {
          folderMapComponent.highlightTarget(action, view.file);
        },
        onMap(mapButton: HTMLElement): void {
          invokeAsyncSafely(() => folderMapComponent.show(view.leaf, mapButton));
        }
      };
      viewBars = {
        bottom: new NavigatorBar({ ...params, placement: NavigatorBarPlacement.Bottom }),
        top: new NavigatorBar({ ...params, placement: NavigatorBarPlacement.Top })
      };
      this.bars.set(view, viewBars);
    }
    return viewBars;
  }

  /**
   * Moves the editor's scroll-past-end space from the content's bottom padding to below the bottom bar.
   * Without it the bar would sit half a pane below the last line.
   *
   * @param editView - The editor, right after it set its bottom padding.
   */
  private moveBottomPadding(editView: MarkdownEditView): void {
    const bottomEl = this.bars.get(editView.view)?.bottom.el;
    if (bottomEl?.parentElement !== editView.sizerEl) {
      return;
    }
    const contentEl = editView.cm.contentDOM;
    bottomEl.setCssProps({ [SCROLL_PAST_END_CSS_PROPERTY]: contentEl.style.paddingBottom });
    // An inline write on purpose: the editor writes this padding inline on every re-measure, and a class would
    // Lose to it without `!important`.
    contentEl.setCssStyles({ paddingBottom: NO_PADDING });
  }

  private patchEditView(editView: MarkdownEditView): void {
    if (this.isEditViewPatched) {
      return;
    }
    this.isEditViewPatched = true;
    // The editor's class is not exported, so its prototype is reached through an instance.
    const editViewPrototype = Object.getPrototypeOf(editView) as MarkdownEditView;
    // Obsidian 1.16 dropped the method and sets the space through CSS, which the stylesheet handles.
    if (typeof (editViewPrototype as Partial<MarkdownEditView>).updateBottomPadding !== 'function') {
      return;
    }
    this.monkeyAroundComponent.registerMethodPatch({
      $object: editViewPrototype,
      methodName: 'updateBottomPadding',
      patchHandler: ({ fallback, originalThis }) => {
        fallback();
        this.moveBottomPadding(originalThis);
      }
    });
  }

  /**
   * Refreshes the bars whenever the File explorer re-sorts: after a change of sort order, and after a
   * custom-sort plugin asks for a sort.
   */
  private patchFileExplorerView(): void {
    if (this.isFileExplorerViewPatched) {
      return;
    }
    const fileExplorerView = getFileExplorerView(this.app);
    if (!fileExplorerView) {
      return;
    }
    this.isFileExplorerViewPatched = true;
    // The File explorer's class is not exported, so its prototype is reached through its view.
    const fileExplorerViewPrototype = Object.getPrototypeOf(fileExplorerView) as typeof fileExplorerView;
    this.monkeyAroundComponent.registerMethodPatch({
      $object: fileExplorerViewPrototype,
      methodName: 'sort',
      patchHandler: ({ fallback }) => {
        fallback();
        this.requestRefresh();
      }
    });
  }

  private placeBars(view: MarkdownView): void {
    const viewBars = this.bars.get(view);
    if (!viewBars) {
      return;
    }
    const { bottom, top } = viewBars;
    const { showBottomBar, showTopBar } = this.getVisibility();

    if (view.getMode() === 'preview') {
      const { renderer } = view.previewMode;
      const headerEl = renderer.header?.el;
      const footerEl = renderer.footer?.el;
      bottom.el.setCssProps({ [SCROLL_PAST_END_CSS_PROPERTY]: '' });
      view.editMode.sizerEl.removeClasses([BOTTOM_BAR_IN_EDITOR_CSS_CLASS, NAVIGATOR_BAR_IN_EDITOR_CSS_CLASS]);
      if (
        headerEl && this.placeOrRemove(top.el, showTopBar, headerEl.firstElementChild === top.el, () => {
          headerEl.prepend(top.el);
        })
      ) {
        renderer.updateHeader();
      }
      if (
        footerEl && this.placeOrRemove(bottom.el, showBottomBar, footerEl.firstElementChild === bottom.el, () => {
          footerEl.prepend(bottom.el);
        })
      ) {
        renderer.updateFooter();
      }
      return;
    }

    const editView = view.editMode;
    const { sizerEl } = editView;
    const contentContainerEl = editView.cm.contentDOM.parentElement;
    if (!contentContainerEl) {
      return;
    }
    const isTopChanged = this.placeOrRemove(top.el, showTopBar, sizerEl.firstElementChild === top.el, () => {
      sizerEl.prepend(top.el);
    });
    const isBottomChanged = this.placeOrRemove(bottom.el, showBottomBar, contentContainerEl.nextElementSibling === bottom.el, () => {
      contentContainerEl.after(bottom.el);
    });
    sizerEl.toggleClass(BOTTOM_BAR_IN_EDITOR_CSS_CLASS, bottom.el.parentElement === sizerEl);
    sizerEl.toggleClass(NAVIGATOR_BAR_IN_EDITOR_CSS_CLASS, top.el.parentElement === sizerEl || bottom.el.parentElement === sizerEl);
    if (isTopChanged || isBottomChanged) {
      // Re-runs `updateBottomPadding`, which puts the scroll-past-end space back where it belongs.
      editView.onResize();
    }
  }

  /**
   * Puts a bar where it belongs, or takes it out when it is hidden.
   *
   * @param el - The bar's element.
   * @param isShown - Whether the bar shows.
   * @param isInPlace - Whether the bar is already where it belongs.
   * @param place - Puts the bar where it belongs.
   * @returns Whether the element moved, so the container it is in or left must be re-measured.
   */
  private placeOrRemove(el: HTMLElement, isShown: boolean, isInPlace: boolean, place: () => void): boolean {
    if (!isShown) {
      if (!el.parentElement) {
        return false;
      }
      el.detach();
      el.setCssProps({ [SCROLL_PAST_END_CSS_PROPERTY]: '' });
      return true;
    }
    if (isInPlace) {
      return false;
    }
    place();
    return true;
  }

  private removeBars(view: MarkdownView, viewBars: ViewBars): void {
    this.bars.delete(view);
    const wasInEditor = viewBars.top.el.parentElement === view.editMode.sizerEl || viewBars.bottom.el.parentElement === view.editMode.sizerEl;
    viewBars.top.el.detach();
    viewBars.bottom.el.detach();
    view.editMode.sizerEl.removeClasses([BOTTOM_BAR_IN_EDITOR_CSS_CLASS, NAVIGATOR_BAR_IN_EDITOR_CSS_CLASS]);
    if (wasInEditor) {
      view.editMode.onResize();
    } else {
      const { renderer } = view.previewMode;
      renderer.updateHeader();
      renderer.updateFooter();
    }
  }

  private updateBars(view: MarkdownView, viewBars: ViewBars): void {
    const { file } = view;
    const state = {
      isAvailable: (action: NavigationAction): boolean => this.siblingNavigator.getTarget(action, file) !== null,
      position: this.siblingNavigator.getPosition(file)
    };
    viewBars.top.update(state);
    viewBars.bottom.update(state);
  }
}
