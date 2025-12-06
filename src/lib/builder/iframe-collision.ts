import type { ClientRect, CollisionDetection } from "@dnd-kit/core";
import { closestCenter } from "@dnd-kit/core";
import { getIframeElementRect } from "./iframe-coordinates";

/**
 * iframe対応のコリジョン検出関数
 * iframe内の要素の位置を親ウィンドウの座標系で正しく計算する
 */
export const iframeAwareCollisionDetection: CollisionDetection = (args) => {
  const { droppableContainers } = args;

  // iframe要素を取得
  const iframe = document.querySelector(
    'iframe[title="Preview"]',
  ) as HTMLIFrameElement | null;

  if (!iframe) {
    // iframeが見つからない場合は標準のコリジョン検出を使用
    return closestCenter(args);
  }

  // 各droppableコンテナの位置をiframe座標系で再計算
  const adjustedContainers = droppableContainers.map((container) => {
    const node = container.node.current;

    if (!node) {
      return container;
    }

    // ノードがiframe内にあるかチェック
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    const isInIframe = iframeDoc?.contains(node);

    if (isInIframe) {
      // iframe内の要素の場合、親ウィンドウの座標系に変換
      const adjustedRect = getIframeElementRect(node, iframe);

      return {
        ...container,
        rect: {
          current: adjustedRect as ClientRect,
        },
      };
    }

    return container;
  });

  // 調整されたコンテナで標準のコリジョン検出を実行
  return closestCenter({
    ...args,
    droppableContainers: adjustedContainers,
  });
};
