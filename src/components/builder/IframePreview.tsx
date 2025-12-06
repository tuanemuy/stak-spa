"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface IframePreviewProps {
  children: React.ReactNode;
  width?: string;
}

// reset.cssの内容を直接定義
const RESET_CSS = `
/***
    The new CSS reset - version 1.11.3 (last updated 25.08.2024)
    GitHub page: https://github.com/elad2412/the-new-css-reset
***/

/*
    Remove all the styles of the "User-Agent-Stylesheet", except for the 'display' property
    - The "symbol *" part is to solve Firefox SVG sprite bug
    - The "html" element is excluded, otherwise a bug in Chrome breaks the CSS hyphens property (https://github.com/elad2412/the-new-css-reset/issues/36)
 */
*:where(
    :not(html, iframe, canvas, img, svg, video, audio):not(svg *, symbol *)
  ) {
  all: unset;
  display: revert;
}

/* Preferred box-sizing value */
*,
*::before,
*::after {
  box-sizing: border-box;
}

/* Fix mobile Safari increase font-size on landscape mode */
html {
  -moz-text-size-adjust: none;
  -webkit-text-size-adjust: none;
  text-size-adjust: none;
}

/* Reapply the pointer cursor for anchor tags */
a,
button {
  cursor: revert;
}

/* Remove list styles (bullets/numbers) */
ol,
ul,
menu,
summary {
  list-style: none;
}

/* Firefox: solve issue where nested ordered lists continue numbering from parent (https://bugzilla.mozilla.org/show_bug.cgi?id=1881517) */
ol {
  counter-reset: revert;
}

/* For images to not be able to exceed their container */
img {
  max-inline-size: 100%;
  max-block-size: 100%;
}

/* removes spacing between cells in tables */
table {
  border-collapse: collapse;
}

/* Safari - solving issue when using user-select:none on the <body> text input doesn't working */
input,
textarea {
  -webkit-user-select: auto;
}

/* revert the 'white-space' property for textarea elements on Safari */
textarea {
  white-space: revert;
}

/* minimum style to allow to style meter element */
meter {
  -webkit-appearance: revert;
  appearance: revert;
}

/* preformatted text - use only for this feature */
:where(pre) {
  all: revert;
  box-sizing: border-box;
}

/* reset default text opacity of input placeholder */
::placeholder {
  color: unset;
}

/* fix the feature of 'hidden' attribute.
   display:revert; revert to element instead of attribute */
:where([hidden]) {
  display: none;
}

/* revert for bug in Chromium browsers
   - fix for the content editable attribute will work properly.
   - webkit-user-select: auto; added for Safari in case of using user-select:none on wrapper element*/
:where([contenteditable]:not([contenteditable="false"])) {
  -moz-user-modify: read-write;
  -webkit-user-modify: read-write;
  overflow-wrap: break-word;
  -webkit-line-break: after-white-space;
  -webkit-user-select: auto;
}

/* apply back the draggable feature - exist only in Chromium and Safari */
:where([draggable="true"]) {
  -webkit-user-drag: element;
}

/* Revert Modal native behavior */
:where(dialog:modal) {
  all: revert;
  box-sizing: border-box;
}

/* Remove details summary webkit styles */
::-webkit-details-marker {
  display: none;
}
`;

/**
 * iframe内にコンテンツを描画するコンポーネント
 * 外部CSSの影響を受けず、reset.cssのみが適用される
 */
export const IframePreview = ({ children, width }: IframePreviewProps) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeDocument, setIframeDocument] = useState<Document | null>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!iframeDoc) return;

    // HTMLの初期構造を作成
    iframeDoc.open();
    iframeDoc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style id="reset-css">${RESET_CSS}</style>
          <style>
            html, body {
              margin: 0;
              padding: 0;
              height: 100%;
              overflow: auto;
            }
            #preview-root {
              min-height: 100%;
            }
          </style>
        </head>
        <body>
          <div id="preview-root"></div>
        </body>
      </html>
    `);
    iframeDoc.close();

    // Reactのportalターゲットを取得
    const root = iframeDoc.getElementById("preview-root");
    if (root) {
      setIframeDocument(iframeDoc);
    }

    // iframe内のマウスイベントを親ウィンドウに転送
    // これによりdnd-kitがiframe内のドラッグ操作を検知できる
    const iframeWindow = iframe.contentWindow;
    if (!iframeWindow) return;

    const forwardEvent = (event: MouseEvent | PointerEvent | TouchEvent) => {
      // iframeの位置を取得（親ウィンドウ内での位置）
      const rect = iframe.getBoundingClientRect();

      // iframe内のスクロール位置を考慮
      const iframeScrollX = iframeWindow.scrollX || 0;
      const iframeScrollY = iframeWindow.scrollY || 0;

      // iframe内の座標を親ウィンドウの座標に変換
      // clientXはiframe内のビューポート座標なので、iframeの位置を加算
      const parentX = rect.left + (event as MouseEvent).clientX;
      const parentY = rect.top + (event as MouseEvent).clientY;

      // pageX/pageYも変換（スクロール位置を含む）
      const parentPageX =
        rect.left +
        ((event as MouseEvent).pageX ||
          (event as MouseEvent).clientX + iframeScrollX);
      const parentPageY =
        rect.top +
        ((event as MouseEvent).pageY ||
          (event as MouseEvent).clientY + iframeScrollY);

      // 元のイベントのターゲット要素を保持
      const originalTarget = event.target;

      // 新しいイベントを作成
      const newEvent = new (event.constructor as typeof MouseEvent)(
        event.type,
        {
          bubbles: true,
          cancelable: true,
          composed: true,
          view: window,
          detail: (event as MouseEvent).detail,
          screenX: (event as MouseEvent).screenX,
          screenY: (event as MouseEvent).screenY,
          clientX: parentX,
          clientY: parentY,
          ctrlKey: (event as MouseEvent).ctrlKey,
          shiftKey: (event as MouseEvent).shiftKey,
          altKey: (event as MouseEvent).altKey,
          metaKey: (event as MouseEvent).metaKey,
          button: (event as MouseEvent).button,
          buttons: (event as MouseEvent).buttons,
          relatedTarget: (event as MouseEvent).relatedTarget,
        },
      );

      // pageX/pageYを手動で設定（TypeScriptの型定義にはないが実行時には存在する）
      Object.defineProperty(newEvent, "pageX", {
        value: parentPageX,
        writable: false,
        enumerable: true,
      });
      Object.defineProperty(newEvent, "pageY", {
        value: parentPageY,
        writable: false,
        enumerable: true,
      });

      // カスタムプロパティとしてiframe内の元のターゲットとiframe要素を保存
      Object.defineProperty(newEvent, "iframeTarget", {
        value: originalTarget,
        enumerable: false,
      });
      Object.defineProperty(newEvent, "iframe", {
        value: iframe,
        enumerable: false,
      });

      // 親ウィンドウのdocumentにイベントをディスパッチ
      // これによりdnd-kitが親ウィンドウのコンテキストでイベントを処理できる
      window.document.body.dispatchEvent(newEvent);
    };

    // 各種イベントリスナーを登録
    const events = [
      "pointerdown",
      "pointermove",
      "pointerup",
      "pointercancel",
      "mousedown",
      "mousemove",
      "mouseup",
      "touchstart",
      "touchmove",
      "touchend",
      "touchcancel",
    ];

    for (const eventType of events) {
      iframeWindow.document.addEventListener(
        eventType,
        forwardEvent as EventListener,
        true,
      );
    }

    // クリーンアップ
    return () => {
      for (const eventType of events) {
        iframeWindow.document.removeEventListener(
          eventType,
          forwardEvent as EventListener,
          true,
        );
      }
    };
  }, []);

  return (
    <>
      <iframe
        ref={iframeRef}
        title="Preview"
        style={{
          width: "100%",
          maxWidth: width || "100%",
          height: "100%",
          border: "none",
          display: "block",
        }}
      />
      {iframeDocument &&
        createPortal(
          children,
          iframeDocument.getElementById("preview-root") as HTMLElement,
        )}
    </>
  );
};
