# アーキテクチャ設計

このドキュメントは、ノーコードWebサイトビルダーSPAの技術的な設計について記述します。

## ディレクトリ構造

```
src/
├── app/                          # Next.js App Router
│   ├── (builder)/                # ビルダー画面
│   │   └── editor/               # エディタページ
│   └── styles/
├── components/                   # UIコンポーネント
│   ├── ui/                       # shadcn/ui
│   ├── builder/                  # ビルダー固有のコンポーネント
│   │   ├── ElementPalette.tsx
│   │   ├── Preview.tsx
│   │   ├── PropertyEditor.tsx
│   │   └── ...
│   └── elements/                 # Element描画コンポーネント
│       ├── ContainerElement.tsx
│       ├── TextElement.tsx
│       └── ...
├── lib/
│   ├── builder/                  # ビルダーのコアロジック
│   │   ├── elements/             # Element定義
│   │   │   ├── registry.ts       # Element登録管理
│   │   │   ├── container.ts
│   │   │   ├── text.ts
│   │   │   └── ...
│   │   ├── nodes/                # Nodeツリー管理
│   │   │   ├── tree.ts           # ツリー操作ユーティリティ
│   │   │   ├── validator.ts     # Nodeバリデーション
│   │   │   └── ...
│   │   ├── breakpoints/          # ブレークポイント管理
│   │   │   ├── config.ts
│   │   │   └── resolver.ts       # プロパティ継承ロジック
│   │   ├── storage/              # データ永続化
│   │   │   ├── local-storage.ts  # localStorage管理
│   │   │   ├── indexed-db.ts     # IndexedDB管理
│   │   │   └── serializer.ts     # データシリアライズ
│   │   └── store/                # 状態管理
│   │       ├── useBuilderStore.ts
│   │       └── ...
│   └── utils/                    # ユーティリティ
│       └── ...
└── types/                        # 型定義
    ├── element.ts
    ├── node.ts
    ├── breakpoint.ts
    └── ...
```

## 状態管理（Zustand）

### BuilderStore設計

```typescript
interface BuilderStore {
  // ページ情報
  currentPage: Page | null
  pages: Page[]  // 全ページリスト（Phase 3）

  // Nodeツリー
  nodes: Map<string, Node>
  rootNodeIds: string[]

  // 選択状態
  selectedNodeId: string | null

  // レスポンシブ
  currentBreakpoint: string

  // 履歴管理（Phase 3）
  history: {
    past: HistoryEntry[]
    future: HistoryEntry[]
  }

  // Actions - Node操作
  addNode: (node: Node, parentId?: string) => void
  updateNode: (nodeId: string, updates: Partial<Node>) => void
  deleteNode: (nodeId: string) => void
  moveNode: (nodeId: string, newParentId: string | null, newOrder: number) => void
  duplicateNode: (nodeId: string) => void

  // Actions - UI状態
  selectNode: (nodeId: string | null) => void
  setBreakpoint: (breakpoint: string) => void

  // Actions - ページ管理（Phase 3）
  loadPage: (pageId: string) => Promise<Result<void, Error>>
  savePage: () => Promise<Result<void, Error>>
  createPage: (name: string) => Promise<Result<Page, Error>>
  deletePage: (pageId: string) => Promise<Result<void, Error>>

  // Actions - 履歴（Phase 3）
  undo: () => void
  redo: () => void
}
```

### 状態管理の方針

- **Zustand**をメインの状態管理ライブラリとして使用
- ストアは単一のグローバルストアとして設計
- Node操作は全てストア経由で行い、一貫性を保つ
- 履歴管理（Undo/Redo）もストアで管理

## データ永続化戦略

### Phase 1-2: localStorage

**目的**: シンプルな実装でMVPを素早く構築

**特徴**:
- ページデータをJSON文字列としてlocalStorageに保存
- 同期的なAPI、シンプルな実装
- 制約：最大5-10MBのストレージ容量

**実装例**:

```typescript
// lib/builder/storage/local-storage.ts
export const savePageToLocalStorage = (page: Page): Result<void, Error> => {
  try {
    const json = JSON.stringify(page)
    localStorage.setItem(`page:${page.id}`, json)
    return ok(undefined)
  } catch (error) {
    return err(new Error('Failed to save page'))
  }
}

export const loadPageFromLocalStorage = (pageId: string): Result<Page, Error> => {
  try {
    const json = localStorage.getItem(`page:${pageId}`)
    if (!json) return err(new Error('Page not found'))
    const page = JSON.parse(json) as Page
    return ok(page)
  } catch (error) {
    return err(new Error('Failed to load page'))
  }
}

export const listPagesFromLocalStorage = (): Result<Page[], Error> => {
  try {
    const pages: Page[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith('page:')) {
        const json = localStorage.getItem(key)
        if (json) {
          pages.push(JSON.parse(json) as Page)
        }
      }
    }
    return ok(pages)
  } catch (error) {
    return err(new Error('Failed to list pages'))
  }
}
```

### Phase 3: IndexedDB（オプション）

**目的**: 大規模なページやメディアファイルの保存が必要な場合

**特徴**:
- より大きなストレージ容量（数百MB〜数GB）
- 非同期API
- より高度なクエリやインデックス機能
- オフライン対応の強化
- Blob（画像等）の保存に対応

**検討ポイント**:
- 実装の複雑さ vs 必要性
- ライブラリ（Dexie.js等）の利用を検討
- localStorageとの共存・移行戦略

## Element定義システム

### Element定義の構造

各Elementは以下の要素で構成される：

```typescript
interface ElementDefinition {
  type: string                    // 一意な識別子
  name: string                    // 表示用の名称
  category: string                // カテゴリ分類
  propsSchema: z.ZodObject<any>   // プロパティスキーマ
  defaultProps: any               // デフォルト値
  formDefinition: FormDefinition  // フォーム定義
  renderComponent: () => Promise<ComponentType>  // 描画コンポーネント
  icon?: string                   // アイコン
  allowChildren: boolean          // 子要素の可否
}
```

### Element定義の実装例

```typescript
// lib/builder/elements/heading.ts
import { z } from 'zod'
import type { ElementDefinition } from '@/types/element'

const headingPropsSchema = z.object({
  text: z.string().default('見出し'),
  level: z.enum(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']).default('h2'),
  color: z.string().default('#000000'),
  fontSize: z.string().default('2rem'),
  fontWeight: z.enum(['normal', 'bold', 'bolder']).default('bold'),
})

export const headingElement: ElementDefinition = {
  type: 'heading',
  name: '見出し',
  category: 'basic',
  propsSchema: headingPropsSchema,
  defaultProps: headingPropsSchema.parse({}),
  allowChildren: false,
  renderComponent: () => import('@/app/components/elements/HeadingElement'),
  formDefinition: {
    fields: [
      { name: 'text', type: 'text', label: 'テキスト' },
      { name: 'level', type: 'select', label: 'レベル', options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] },
      { name: 'color', type: 'color', label: '色' },
      { name: 'fontSize', type: 'text', label: 'フォントサイズ' },
      { name: 'fontWeight', type: 'select', label: '太さ', options: ['normal', 'bold', 'bolder'] },
    ]
  }
}
```

### Elementレジストリ

```typescript
// lib/builder/elements/registry.ts
import { headingElement } from './heading'
import { textElement } from './text'
import { containerElement } from './container'

export const elementRegistry = new Map<string, ElementDefinition>([
  ['heading', headingElement],
  ['text', textElement],
  ['container', containerElement],
])

export const getElement = (type: string): ElementDefinition | undefined => {
  return elementRegistry.get(type)
}

export const getAllElements = (): ElementDefinition[] => {
  return Array.from(elementRegistry.values())
}

export const getElementsByCategory = (category: string): ElementDefinition[] => {
  return Array.from(elementRegistry.values()).filter(
    (element) => element.category === category
  )
}
```

## Nodeツリー管理

### ツリー操作ユーティリティ

```typescript
// lib/builder/nodes/tree.ts
import type { Node } from '@/types/node'

/**
 * Nodeツリーからノードを検索
 */
export const findNode = (
  nodes: Map<string, Node>,
  nodeId: string
): Node | undefined => {
  return nodes.get(nodeId)
}

/**
 * 親ノードを取得
 */
export const getParentNode = (
  nodes: Map<string, Node>,
  nodeId: string
): Node | undefined => {
  const node = nodes.get(nodeId)
  if (!node || !node.parentId) return undefined
  return nodes.get(node.parentId)
}

/**
 * 子ノードを取得
 */
export const getChildNodes = (
  nodes: Map<string, Node>,
  nodeId: string
): Node[] => {
  const node = nodes.get(nodeId)
  if (!node) return []

  return node.children
    .map(childId => nodes.get(childId))
    .filter((node): node is Node => node !== undefined)
    .sort((a, b) => a.order - b.order)
}

/**
 * ノードの深さを取得
 */
export const getNodeDepth = (
  nodes: Map<string, Node>,
  nodeId: string
): number => {
  let depth = 0
  let currentNode = nodes.get(nodeId)

  while (currentNode?.parentId) {
    depth++
    currentNode = nodes.get(currentNode.parentId)
  }

  return depth
}

/**
 * サブツリー全体を取得（自身を含む）
 */
export const getSubtree = (
  nodes: Map<string, Node>,
  nodeId: string
): Node[] => {
  const result: Node[] = []
  const node = nodes.get(nodeId)

  if (!node) return result

  result.push(node)

  for (const childId of node.children) {
    result.push(...getSubtree(nodes, childId))
  }

  return result
}
```

## レスポンシブプロパティ解決

### プロパティ構造の改善（フィールド優先）

従来のブレークポイント優先構造から、**フィールド優先構造**に変更しました。これにより、フィールドごとにStatic/Responsiveを制御できるようになりました。

#### プロパティ値の型定義

```typescript
// Static（全ブレークポイント共通）のプロパティ値
interface StaticPropValue {
  type: 'static'
  value: unknown
}

// Responsive（ブレークポイントごとに異なる）のプロパティ値
interface ResponsivePropValue {
  type: 'responsive'
  values: { [breakpoint: string]: unknown }
}

type PropValue = StaticPropValue | ResponsivePropValue

// Nodeのprops
interface Node {
  // ...
  props: { [propName: string]: PropValue }
}
```

#### 構造の比較

```typescript
// 旧構造（ブレークポイント優先）
props: {
  desktop: { fontSize: '16px', color: '#000', content: 'Hello' },
  mobile: { fontSize: '14px' }
}

// 新構造（フィールド優先）
props: {
  fontSize: { type: 'responsive', values: { desktop: '16px', mobile: '14px' } },
  color: { type: 'static', value: '#000' },
  content: { type: 'static', value: 'Hello' }
}
```

### プロパティ継承ロジック

```typescript
// lib/builder/breakpoints/resolver.ts
import type { Node } from '@/types/node'
import type { Breakpoint } from '@/types/breakpoint'

/**
 * ブレークポイントの優先順位に従ってプロパティを解決
 * - Static（type: "static"）のプロパティはそのまま返す
 * - Responsive（type: "responsive"）のプロパティは継承チェーンを構築して解決
 */
export const resolveNodeProps = (
  node: Node,
  breakpoint: string,
  breakpoints: Breakpoint[]
): Record<string, unknown> => {
  const sortedBreakpoints = [...breakpoints].sort((a, b) => a.order - b.order)

  const currentIndex = sortedBreakpoints.findIndex(bp => bp.name === breakpoint)
  if (currentIndex === -1) {
    throw new Error(`Breakpoint ${breakpoint} not found`)
  }

  const inheritanceChain = sortedBreakpoints.slice(0, currentIndex + 1)
  const resolvedProps: Record<string, unknown> = {}

  for (const [propName, propValue] of Object.entries(node.props)) {
    if (propValue.type === 'static') {
      // Staticプロパティはそのまま使用
      resolvedProps[propName] = propValue.value
    } else if (propValue.type === 'responsive') {
      // Responsiveプロパティは継承チェーンを辿って解決
      let resolvedValue: unknown = undefined

      for (const bp of inheritanceChain) {
        if (propValue.values[bp.name] !== undefined) {
          resolvedValue = propValue.values[bp.name]
        }
      }

      resolvedProps[propName] = resolvedValue
    }
  }

  return resolvedProps
}
```

### Element定義のフィールド設定

各フィールドに`responsive`フラグを追加：

```typescript
formDefinition: {
  fields: [
    { type: 'textarea', name: 'content', label: 'テキスト', responsive: false },
    { type: 'text', name: 'fontSize', label: 'フォントサイズ', responsive: true },
    { type: 'color', name: 'color', label: 'テキスト色', responsive: false },
  ]
}
```

### マイグレーション

既存データの変換用ユーティリティを提供：

```typescript
// lib/builder/nodes/migration.ts
import { migrateNodeToFieldFirst, migratePageNodes } from '@/lib/builder/nodes/migration'

// 単一Nodeのマイグレーション
const newNode = migrateNodeToFieldFirst(oldNode)

// Page全体のマイグレーション
const migratedNodes = migratePageNodes(oldPageNodes)
```

## コンポーネント設計

### Element描画コンポーネント

```typescript
// components/elements/ContainerElement.tsx
import type { FC, ReactNode } from 'react'
import type { ContainerProps } from '@/lib/builder/elements/container'

interface ContainerElementProps extends ContainerProps {
  children?: ReactNode
}

export const ContainerElement: FC<ContainerElementProps> = ({
  display,
  flexDirection,
  justifyContent,
  alignItems,
  gap,
  width,
  height,
  minHeight,
  padding,
  margin,
  backgroundColor,
  borderWidth,
  borderColor,
  borderRadius,
  children,
}) => {
  // スタイルマッピングとレンダリング実装
  return (
    <div style={{ /* ... */ }}>
      {children}
    </div>
  )
}
```

### プレビューコンポーネント

```typescript
// components/builder/Preview.tsx
import { useBuilderStore } from '@/lib/builder/store/useBuilderStore'
import { getElement } from '@/lib/builder/elements/registry'
import { resolveNodeProps } from '@/lib/builder/breakpoints/resolver'
import { lazy, Suspense } from 'react'

export const Preview = () => {
  const { nodes, rootNodeIds, currentBreakpoint, selectedNodeId } = useBuilderStore()

  const renderNode = (nodeId: string) => {
    const node = nodes.get(nodeId)
    if (!node) return null

    const element = getElement(node.elementType)
    if (!element) return null

    const Component = lazy(element.renderComponent)
    const props = resolveNodeProps(node, currentBreakpoint, breakpoints)

    const isSelected = selectedNodeId === nodeId

    return (
      <div
        key={nodeId}
        className={isSelected ? 'ring-2 ring-blue-500' : ''}
        onClick={() => selectNode(nodeId)}
      >
        <Suspense fallback={<div>Loading...</div>}>
          <Component {...props} />
        </Suspense>

        {element.allowChildren && node.children.map(renderNode)}
      </div>
    )
  }

  return (
    <div className="preview-container">
      {rootNodeIds.map(renderNode)}
    </div>
  )
}
```

## データフロー

```
User Interaction
      ↓
UI Component (ElementPalette, PropertyEditor, etc.)
      ↓
BuilderStore Action
      ↓
State Update (nodes, selectedNodeId, etc.)
      ↓
Preview Re-render
      ↓
Element Component
```

## パフォーマンス最適化

### メモ化戦略

1. **コンポーネントレベル**
   - `React.memo`で不要な再レンダリングを防ぐ
   - 特にElement描画コンポーネントは積極的にメモ化

2. **状態管理レベル**
   - Zustandのセレクタを使用して必要な状態のみを購読
   - `shallow`比較を活用

3. **計算処理レベル**
   - `useMemo`で重い計算結果をキャッシュ
   - プロパティ解決処理など

### 仮想化

- 100個以上のNodeがある場合、仮想スクロールを検討
- `react-window`や`react-virtuoso`の導入

## エラーハンドリング

### neverthrowの活用

```typescript
import { Result, ok, err } from 'neverthrow'

export const createNode = (
  elementType: string,
  parentId?: string
): Result<Node, Error> => {
  const element = getElement(elementType)

  if (!element) {
    return err(new Error(`Element type ${elementType} not found`))
  }

  try {
    const node: Node = {
      id: crypto.randomUUID(),
      elementType,
      props: {
        desktop: element.defaultProps,
      },
      parentId: parentId ?? null,
      order: 0,
      children: [],
    }

    return ok(node)
  } catch (error) {
    return err(new Error('Failed to create node'))
  }
}
```

## テスト戦略

### 単体テスト
- ツリー操作ユーティリティ
- プロパティ解決ロジック
- バリデーション関数

### コンポーネントテスト
- Element描画コンポーネント
- UIコンポーネント（パレット、エディタ等）

### E2Eテスト（Phase 3）
- ドラッグアンドドロップ操作
- プロパティ編集フロー
- ページ保存・読み込み