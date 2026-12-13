// Process rendered copy only. Form values, editor documents and API data keep
// ordinary spaces so searches, validation and saved text remain unchanged.
const preposition =
  /(?<![^\s(«„“—])(?:в|во|к|ко|с|со|у|о|об|обо|на|над|надо|под|подо|из|из-за|из-под|от|ото|до|за|по|при|про|для|без|через|перед|передо|между|около|после|вне|вместо|вдоль|среди|ради|и|а|но|или|не) (?=\S)/giu;

function bindText(node: Node) {
  const value = node.nodeValue;
  if (
    !value?.includes(" ") ||
    node.parentElement?.closest(
      "input, textarea, select, [contenteditable], .ProseMirror, code, pre, script, style, svg",
    )
  )
    return;
  const bound = value.replace(
    preposition,
    (word) => word.slice(0, -1) + "\u00a0",
  );
  if (value !== bound) node.nodeValue = bound;
}

export function observeTypography() {
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "characterData") bindText(record.target);
      for (const node of record.addedNodes) {
        if (node.nodeType === Node.TEXT_NODE) bindText(node);
        else if (node instanceof HTMLElement) {
          const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) bindText(walker.currentNode);
        }
      }
    }
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
  });
  if (import.meta.hot) import.meta.hot.dispose(() => observer.disconnect());
}
