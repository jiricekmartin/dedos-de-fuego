<script lang="ts">
  /**
   * Short explanation of a glossary term, shown next to the clicked word.
   * On narrow screens it becomes a bottom sheet so it is easy to read and close.
   */
  import { glossary } from '../data/glossary';
  import { termPopup } from '../lib/termPopup.svelte';
  import { href } from '../lib/router.svelte';
  import RichText from './RichText.svelte';

  const entry = $derived(termPopup.key ? glossary[termPopup.key] : null);

  let box = $state<HTMLDivElement>();
  let style = $state('');
  let sheet = $state(false);

  const WIDTH = 320;
  const GAP = 8;

  function place() {
    const anchor = termPopup.anchor;
    // A term clicked inside the popup itself gets re-rendered; keep the current position.
    if (!anchor || !box || !anchor.isConnected) return;
    sheet = window.innerWidth < 600;
    if (sheet) {
      style = '';
      return;
    }
    const r = anchor.getBoundingClientRect();
    const h = box.offsetHeight;
    const left = Math.min(window.innerWidth - WIDTH - GAP, Math.max(GAP, r.left + r.width / 2 - WIDTH / 2));
    const below = r.bottom + GAP + h < window.innerHeight;
    const top = below ? r.bottom + GAP : Math.max(GAP, r.top - GAP - h);
    style = `left:${left}px;top:${top}px;width:${WIDTH}px`;
  }

  $effect(() => {
    if (!entry) return;
    // Position after the content has rendered.
    requestAnimationFrame(place);
    box?.focus({ preventScroll: true });
  });

  function onDocClick(e: MouseEvent) {
    if (!entry) return;
    const t = e.target as Node;
    if (box?.contains(t) || termPopup.anchor?.contains(t)) return;
    termPopup.close();
  }

  function onKey(e: KeyboardEvent) {
    if (entry && e.key === 'Escape') termPopup.close();
  }
</script>

<svelte:window onresize={place} onscroll={() => entry && !sheet && place()} onkeydown={onKey} />
<svelte:document onclick={onDocClick} />

{#if entry}
  {#if sheet}<div class="backdrop" aria-hidden="true"></div>{/if}
  <div
    class="popover"
    class:sheet
    {style}
    bind:this={box}
    role="dialog"
    aria-modal="false"
    aria-labelledby="term-title"
    tabindex="-1"
  >
    <div class="head">
      <span class="cat">{entry.category}</span>
      <button class="close" onclick={() => termPopup.close()} aria-label="Close">×</button>
    </div>
    <h3 id="term-title">{entry.term}</h3>
    <p><RichText text={entry.short} /></p>
    {#if entry.more}<p class="more"><RichText text={entry.more} /></p>{/if}
    <a class="all" href={href({ name: 'glossary', term: entry.key })} onclick={() => termPopup.close()}>
      Open in glossary →
    </a>
  </div>
{/if}

<style>
  .popover {
    position: fixed;
    z-index: 50;
    padding: 0.9rem 1rem 1rem;
    border-radius: var(--radius);
    background: var(--surface);
    border: 1px solid var(--border);
    box-shadow: 0 10px 30px rgba(30, 15, 5, 0.25);
    outline: none;
    animation: pop 0.12s ease-out;
  }

  .popover.sheet {
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: 16px 16px 0 0;
    padding-bottom: max(1rem, env(safe-area-inset-bottom));
    max-height: 70vh;
    overflow-y: auto;
    animation: slide 0.16s ease-out;
  }

  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 49;
    background: rgba(0, 0, 0, 0.35);
  }

  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }

  @keyframes slide {
    from {
      transform: translateY(30%);
      opacity: 0;
    }
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .cat {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
    font-weight: 600;
  }

  .close {
    width: 36px;
    height: 36px;
    margin: -0.4rem -0.5rem 0 0;
    border: none;
    background: none;
    font-size: 1.5rem;
    line-height: 1;
    cursor: pointer;
    color: var(--muted);
  }

  h3 {
    margin: 0.1rem 0 0.4rem;
    color: var(--term);
  }

  p {
    margin: 0 0 0.6rem;
    font-size: 0.95rem;
  }

  .more {
    color: var(--muted);
  }

  .all {
    font-weight: 600;
    font-size: 0.9rem;
    text-decoration: none;
  }
</style>
