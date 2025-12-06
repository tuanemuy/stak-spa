/**
 * iframe内の要素の座標を親ウィンドウの座標系に変換するユーティリティ
 */

/**
 * iframe内の要素のBoundingClientRectを親ウィンドウの座標系に変換
 */
export function getIframeElementRect(
  element: Element,
  iframe: HTMLIFrameElement,
): DOMRect {
  const elementRect = element.getBoundingClientRect();
  const iframeRect = iframe.getBoundingClientRect();

  return new DOMRect(
    iframeRect.left + elementRect.left,
    iframeRect.top + elementRect.top,
    elementRect.width,
    elementRect.height,
  );
}

/**
 * 親ウィンドウの座標をiframe内の座標に変換
 */
export function parentToIframeCoordinates(
  parentX: number,
  parentY: number,
  iframe: HTMLIFrameElement,
): { x: number; y: number } {
  const iframeRect = iframe.getBoundingClientRect();

  return {
    x: parentX - iframeRect.left,
    y: parentY - iframeRect.top,
  };
}

/**
 * iframe内の座標を親ウィンドウの座標に変換
 */
export function iframeToParentCoordinates(
  iframeX: number,
  iframeY: number,
  iframe: HTMLIFrameElement,
): { x: number; y: number } {
  const iframeRect = iframe.getBoundingClientRect();

  return {
    x: iframeRect.left + iframeX,
    y: iframeRect.top + iframeY,
  };
}

/**
 * 指定された座標がiframe内にあるかチェック
 */
export function isPointInIframe(
  x: number,
  y: number,
  iframe: HTMLIFrameElement,
): boolean {
  const rect = iframe.getBoundingClientRect();

  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}
