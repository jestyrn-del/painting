import type { EditorProps } from "@tiptap/pm/view";

export const editorLinkEvents: EditorProps["handleDOMEvents"] = {
  click(_view, event) {
    if (!(event.target instanceof Element)) return false;
    const link = event.target.closest<HTMLAnchorElement>("a[href]");
    if (!link) return false;
    event.preventDefault();
    if (
      (event.ctrlKey || event.metaKey) &&
      ["https:", "http:", "mailto:"].includes(link.protocol)
    ) {
      window.open(link.href, "_blank", "noopener,noreferrer");
    }
    return true;
  },
};
