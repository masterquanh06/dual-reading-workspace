function isInsideRt(node: Node, boundary: HTMLElement): boolean {
  let current: Node | null = node.parentNode;
  while (current && current !== boundary) {
    if (current instanceof HTMLElement && current.tagName === 'RT') {
      return true;
    }
    current = current.parentNode;
  }
  return false;
}

function getBaseTextOffset(
  container: HTMLElement,
  targetNode: Node,
  targetOffset: number,
): number {
  const preRange = document.createRange();
  preRange.selectNodeContents(container);
  preRange.setEnd(targetNode, targetOffset);

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let total = 0;
  let current = walker.nextNode();

  while (current) {
    const textNode = current as Text;
    if (!isInsideRt(textNode, container)) {
      if (textNode === targetNode) {
        total += Math.min(targetOffset, textNode.length);
        break;
      }
      // Entire text node lies before or ends at boundary
      if (preRange.comparePoint(textNode, textNode.length) <= 0) {
        total += textNode.length;
      } else if (preRange.comparePoint(textNode, 0) === 1) {
        break;
      }
    }
    current = walker.nextNode();
  }

  return total;
}

/** Computes [start, end) character offsets inside container ignoring <rt> reading nodes */
export function getBaseTextSelectionRange(
  container: HTMLElement,
): { start: number; end: number } | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
    return null;
  }

  if (selection.toString().trim().length === 0) {
    return null;
  }

  const range = selection.getRangeAt(0);
  if (
    !container.contains(range.startContainer) ||
    !container.contains(range.endContainer)
  ) {
    return null;
  }

  const start = getBaseTextOffset(container, range.startContainer, range.startOffset);
  const end = getBaseTextOffset(container, range.endContainer, range.endOffset);

  if (end <= start) return null;
  return { start, end };
}
