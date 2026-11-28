/** Shared state for the glossary popup that opens when a highlighted term is clicked. */

class TermPopup {
  key = $state<string | null>(null);
  /** Element that opened the popup — used for positioning and to return focus. */
  anchor = $state<HTMLElement | null>(null);

  open(key: string, anchor: HTMLElement): void {
    // Clicking the same term again closes it.
    if (this.key === key && this.anchor === anchor) {
      this.close();
      return;
    }
    this.key = key;
    this.anchor = anchor;
  }

  close(): void {
    this.anchor?.focus({ preventScroll: true });
    this.key = null;
    this.anchor = null;
  }
}

export const termPopup = new TermPopup();
