import type { TAbstractFile } from 'obsidian';

/**
 * Everything an element was rendered from, flattened to values compared by identity.
 *
 * A refresh runs on every event that could matter, and most change nothing. Rendering again would replace the
 * elements the user is on, losing a click in progress and the keyboard focus, so a renderer keeps the signature
 * of what it shows and skips a render whose signature is the same.
 */
export type RenderSignature = readonly unknown[];

/**
 * Lists what an item contributes to a signature. The path is there too, because a rename changes it on the same
 * object.
 *
 * @param item - The item.
 * @returns The item and its path.
 */
export function getItemSignature(item: TAbstractFile): RenderSignature {
  return [item, item.path];
}

/**
 * Tells whether two signatures are the same.
 *
 * @param a - A signature, or `null` when nothing is rendered yet.
 * @param b - The other signature.
 * @returns Whether they are.
 */
export function isSameSignature(a: null | RenderSignature, b: RenderSignature): boolean {
  return a?.length === b.length && a.every((value, index) => value === b[index]);
}
