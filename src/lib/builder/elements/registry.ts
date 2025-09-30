import type { ComponentType, LazyExoticComponent } from "react";
import { lazy } from "react";
import type { ElementDefinition } from "@/types";
import { containerElement } from "./container";
import { textElement } from "./text";

/**
 * Element定義のレジストリ
 */
const elementRegistry = new Map<string, ElementDefinition>([
  ["container", containerElement as ElementDefinition],
  ["text", textElement as ElementDefinition],
]);

/**
 * コンポーネントのキャッシュ（lazy()の結果を再利用）
 */
const componentCache = new Map<
  string,
  // biome-ignore lint/suspicious/noExplicitAny: Element components have dynamic props
  LazyExoticComponent<ComponentType<any>>
>();

/**
 * Element typeから定義を取得
 */
export const getElement = (type: string): ElementDefinition | undefined => {
  return elementRegistry.get(type);
};

/**
 * 全Element定義を取得
 */
export const getAllElements = (): ElementDefinition[] => {
  return Array.from(elementRegistry.values());
};

/**
 * カテゴリ別にElement定義を取得
 */
export const getElementsByCategory = (
  category: string,
): ElementDefinition[] => {
  return Array.from(elementRegistry.values()).filter(
    (element) => element.category === category,
  );
};

/**
 * 全カテゴリを取得
 */
export const getAllCategories = (): string[] => {
  const categories = new Set<string>();
  for (const element of elementRegistry.values()) {
    categories.add(element.category);
  }
  return Array.from(categories);
};

/**
 * Element typeからコンポーネントを取得（キャッシュ付き）
 */
export const getElementComponent = (type: string) => {
  const cached = componentCache.get(type);
  if (cached) return cached;

  const element = elementRegistry.get(type);
  if (!element) return null;

  const lazyComponent = lazy(element.renderComponent);
  componentCache.set(type, lazyComponent);
  return lazyComponent;
};
