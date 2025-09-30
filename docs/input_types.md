# 入力フォームタイプ仕様

このドキュメントでは、ノーコードWebサイトビルダーにおけるプロパティ編集用の入力フォームタイプを定義します。

## 概要

各Elementのプロパティは、その性質に応じた最適な入力UIを通じて編集されます。本仕様では、各入力タイプの用途、UI構成、オプションを明確に定義します。

## 設計原則

1. **直感的な操作性**: プロパティの性質に応じた自然な入力方法を提供
2. **視覚的フィードバック**: 設定内容を視覚的に理解できるUI
3. **効率的な入力**: 頻繁に使う値へのクイックアクセス
4. **柔軟性**: 詳細な値の指定と簡易的な選択の両立
5. **レスポンシブ対応**: ブレークポイントごとの設定をサポート

## 入力タイプ定義

### 1. text - 単一行テキスト入力

**用途**
短いテキスト入力（見出し、ラベル、URL等）

**UI構成**
- テキスト入力フィールド（`<Input>`）
- プレースホルダー表示

**オプション**
- `placeholder?: string` - プレースホルダーテキスト

**TypeScript型定義**
```typescript
interface TextFormField extends BaseFormField {
  type: "text";
  placeholder?: string;
}
```

---

### 2. textarea - 複数行テキスト入力

**用途**
長文テキスト入力（段落、説明文等）

**UI構成**
- テキストエリア（`<Textarea>`）
- リサイズ可能なフィールド

**オプション**
- `placeholder?: string` - プレースホルダーテキスト
- `rows?: number` - 表示行数（デフォルト: 4）

**TypeScript型定義**
```typescript
interface TextareaFormField extends BaseFormField {
  type: "textarea";
  placeholder?: string;
  rows?: number;
}
```

---

### 3. number - 数値入力

**用途**
単位なしの純粋な数値入力（不透明度、z-index、カラム数等）

**UI構成**
- 数値入力フィールド（`<Input type="number">`）
- ステップボタン（増減）

**オプション**
- `min?: number` - 最小値制約
- `max?: number` - 最大値制約
- `step?: number` - ステップ値（増減単位）

**TypeScript型定義**
```typescript
interface NumberFormField extends BaseFormField {
  type: "number";
  min?: number;
  max?: number;
  step?: number;
}
```

---

### 4. size - サイズ入力

**用途**
CSS寸法値の入力（width, height, fontSize, borderWidth等）

**UI構成**
- 数値入力フィールド
- 単位セレクター（ドロップダウン）
- プリセットボタン（キーワード値の選択用）
- スライダー（オプション、将来実装）

**オプション**
- `defaultUnit?: string` - デフォルト単位（例: "px", "rem", "%"）
- `units?: string[]` - 選択可能な単位リスト（例: `["px", "rem", "em", "%", "vh", "vw"]`）
  - **重要**: キーワード値（"auto"等）は単位リストに含めない
- `presets?: Array<{ label: string; value: string }>` - プリセット値（キーワード値専用）
  - 例: `[{ label: "Auto", value: "auto" }, { label: "Fit", value: "fit-content" }]`
- `min?: number` - 最小値（数値モード時に適用）
- `max?: number` - 最大値（数値モード時に適用）
- `showSlider?: boolean` - スライダー表示の有無（将来実装）

**動作仕様**

1. **2つのモード**
   - **数値モード**: 数値 + 単位で入力（例: `100px`, `1.5rem`）
   - **キーワードモード**: プリセット選択によるキーワード値（例: `auto`, `fit-content`）

2. **プリセットボタンの役割**
   - プリセットボタンをクリック → キーワードモードに切り替わり、値全体がキーワードに設定される
   - キーワードモード中は数値入力が`readOnly`、単位選択が`disabled`になる
   - プリセットボタンは選択状態が視覚的に示される（`secondary`バリアント）

3. **数値モードへの復帰**
   - キーワードモード中に数値フィールドまたは単位セレクターをクリック → 数値モードに復帰
   - キーワードモード中は数値フィールドが`readOnly`状態（クリックは可能）
   - 直前に使用していた数値+単位の組み合わせを復元
   - 履歴がない場合はデフォルト値（例: `0px`）を設定

4. **空文字・無効値の扱い**
   - **入力フィールドで全削除（空文字）した場合**:
     - 値として空文字列`""`を出力する
     - 再編集時は最後に使用した単位を保持（ユーザビリティ向上）
   - **外部から空文字列が渡された場合**:
     - 数値モードとして扱い、`value: ""`, `unit: defaultUnit`の状態にする
     - 入力フィールドには何も表示しない（プレースホルダーのみ）
   - **フォーマット時の挙動**:
     - 数値が空文字の場合、単位を含めず空文字列`""`を返す
     - これによりCSSの無効値を防ぐ

5. **状態管理**
   ```typescript
   type SizeInputState =
     | { mode: "numeric"; value: string; unit: string }
     | { mode: "keyword"; value: string; lastNumeric: { value: string; unit: string } };
   ```
   - `value`: 数値モードでは数値文字列（空文字列も許容）
   - `lastNumeric`: キーワード→数値モード復帰時の値を保持

**特記事項**
- キーワード値は自由入力不可、プリセット選択のみ
- "unitless"を単位として指定可能（line-height等の無単位値用）
  - 単位セレクターでの表示ラベルは「-」
- 単位が1つだけの場合、単位セレクターは非表示になる
  - これにより`line-height`など単位なし数値専用のUIを提供可能
- `presets`が空の場合、キーワードモードは利用不可（常に数値モード）

**UI例**

```
┌─────────────────────────────────────┐
│ Width                               │
├─────────────────────────────────────┤
│ [Auto] [Fit] [Full]  ← プリセット  │
│                         (未選択)    │
│ ┌───────┐ ┌────────┐               │
│ │  100  │ │   px  ▼│  ← 有効      │
│ └───────┘ └────────┘               │
└─────────────────────────────────────┘

# Autoプリセット選択時
┌─────────────────────────────────────┐
│ Width                               │
├─────────────────────────────────────┤
│ [Auto] [Fit] [Full]  ← プリセット  │
│  ^^^^^ (選択中)                     │
│ ┌───────┐ ┌────────┐               │
│ │  auto │ │   —   ▼│  ← readOnly │
│ └───────┘ └────────┘   (disabled)  │
│ ↑クリックで数値モードに復帰        │
└─────────────────────────────────────┘
```

**TypeScript型定義**
```typescript
interface SizeFormField extends BaseFormField {
  type: "size";
  defaultUnit?: string;
  units?: string[];
  presets?: Array<{ label: string; value: string }>;
  min?: number;
  max?: number;
  showSlider?: boolean;
}
```

---

### 5. spacing - スペーシング入力

**用途**
4方向の余白設定（padding, margin）

**UI構成**
- **統一モード**: 数値入力 + 単位セレクター（全方向同じ値）
- **個別モード**: top, right, bottom, left の4つの独立した入力
- モード切り替えボタン

**オプション**
- `defaultUnit?: string` - デフォルト単位（例: "rem", "px"）
- `units?: string[]` - 選択可能な単位リスト
- `allowIndividual?: boolean` - 個別設定を許可するか（デフォルト: true）

**TypeScript型定義**
```typescript
interface SpacingFormField extends BaseFormField {
  type: "spacing";
  defaultUnit?: string;
  units?: string[];
  allowIndividual?: boolean;
}
```

---

### 6. select - セレクト選択

**用途**
限定された選択肢から1つを選択（display, fontWeight, textAlign等）

**UI構成**
- ドロップダウンセレクト（`<Select>`）
- 選択肢リスト

**オプション**
- `options: Array<{ value: string; label: string }>` - 選択肢リスト（必須）

**特記事項**
- 選択肢が3個以下の場合はラジオボタンUIも検討可能

**TypeScript型定義**
```typescript
interface SelectFormField extends BaseFormField {
  type: "select";
  options: Array<{ value: string; label: string }>;
}
```

**選択肢の例**
- display: `[{ value: "block", label: "Block" }, { value: "flex", label: "Flex" }, { value: "grid", label: "Grid" }]`
- fontWeight: `[{ value: "400", label: "Normal" }, { value: "700", label: "Bold" }]`

---

### 7. toggle-group - トグルグループ選択

**用途**
アイコンベースで視覚的に選択（textAlign, flexDirection, justifyContent等）

**UI構成**
- アイコンボタンのグループ
- 選択状態の視覚的強調
- ツールチップによる補足説明

**オプション**
- `options: Array<{ value: string; icon: string; tooltip?: string }>` - 選択肢リスト（必須）
  - `value`: 設定値
  - `icon`: アイコン名（Lucide Reactのアイコン名）
  - `tooltip`: ツールチップテキスト（オプション）

**TypeScript型定義**
```typescript
interface ToggleGroupFormField extends BaseFormField {
  type: "toggle-group";
  options: Array<{ value: string; icon: string; tooltip?: string }>;
}
```

**選択肢の例**
- textAlign: `[{ value: "left", icon: "AlignLeft", tooltip: "左揃え" }, { value: "center", icon: "AlignCenter", tooltip: "中央揃え" }, { value: "right", icon: "AlignRight", tooltip: "右揃え" }, { value: "justify", icon: "AlignJustify", tooltip: "両端揃え" }]`

---

### 8. checkbox - チェックボックス

**用途**
ON/OFF の二値選択（真偽値）

**UI構成**
- チェックボックス（`<Checkbox>`）
- またはスイッチUI（`<Switch>`）

**オプション**
なし

**TypeScript型定義**
```typescript
interface CheckboxFormField extends BaseFormField {
  type: "checkbox";
}
```

---

### 9. color - カラー選択

**用途**
色の指定（color, backgroundColor, borderColor等）

**UI構成**
- カラープレビュー（現在の色を表示）
- カラーピッカー（ポップオーバー形式）
- カラーコード入力フィールド（16進数）
- 透明度スライダー（alpha値）
- プリセットカラーパレット（オプション）
- 最近使用した色の履歴（オプション）

**オプション**
なし

**特記事項**
- HEX、RGB、RGBA形式をサポート
- HSL形式のサポート（将来的に検討）

**TypeScript型定義**
```typescript
interface ColorFormField extends BaseFormField {
  type: "color";
}
```

---

## 共通仕様

### レスポンシブ対応

全てのフィールドタイプで `responsive?: boolean` オプションをサポートします。

**`responsive: true` の場合**
- ブレークポイント切り替えタブを表示（Desktop, Tablet, Mobile）
- 各ブレークポイントで独立した値を設定可能
- 未設定の場合は上位ブレークポイントから値を継承
- 継承状態の表示
- リセットボタン（ブレークポイント固有の値を削除）

**TypeScript型定義**
```typescript
interface BaseFormField {
  name: string;
  label: string;
  responsive?: boolean; // デフォルト: false
}
```

---

## 入力タイプとプロパティの対応表

現在実装されているElementとプロパティの組み合わせを以下に示します。

### Container Element

| プロパティ名 | 入力タイプ | レスポンシブ | 備考 |
|------------|-----------|------------|------|
| display | select | ❌ | 選択肢: block, flex, grid |
| flexDirection | select | ✅ | 選択肢: row, column / display=flex時のみ表示 |
| justifyContent | select | ✅ | 選択肢: start, center, end, between, around, evenly / display=flex時のみ表示 |
| alignItems | select | ✅ | 選択肢: start, center, end, stretch / display=flex時のみ表示 |
| gridTemplateColumns | number | ✅ | カラム数（1-12） / display=grid時のみ表示 / 等幅カラムを生成 |
| gap | size | ✅ | 単位: px, rem, em / display=flex,grid時のみ表示 |
| width | size | ✅ | 単位: px, rem, %, vw, auto / プリセット: Auto, Full |
| height | size | ✅ | 単位: px, rem, %, vh, auto / プリセット: Auto |
| minHeight | size | ✅ | 単位: px, rem, vh |
| padding | spacing | ✅ | 単位: px, rem, em / 個別設定可 |
| margin | spacing | ✅ | 単位: px, rem, em / 個別設定可 |
| backgroundColor | color | ❌ | - |
| borderWidth | size | ✅ | 単位: px |
| borderColor | color | ❌ | - |
| borderRadius | size | ✅ | 単位: px, rem, % |

### Text Element

| プロパティ名 | 入力タイプ | レスポンシブ | 備考 |
|------------|-----------|------------|------|
| content | textarea | ❌ | 行数: 4 |
| fontSize | size | ✅ | 単位: px, rem, em |
| fontWeight | select | ❌ | 選択肢: 300, 400, 500, 600, 700, 800 |
| lineHeight | size | ✅ | 単位: unitless のみ / プリセット: Normal<br>※CSSベストプラクティスに従い単位なし数値を使用 |
| textAlign | toggle-group | ✅ | アイコン: AlignLeft, AlignCenter, AlignRight, AlignJustify |
| color | color | ❌ | - |
| padding | spacing | ✅ | 単位: px, rem, em / 個別設定可 |
| margin | spacing | ✅ | 単位: px, rem, em / 個別設定可 |

---

## 将来的な拡張（Phase 2以降）

以下の入力タイプは将来的な実装を検討しています：

### image - 画像入力
- 画像URL入力
- ファイルアップロード
- 画像ライブラリからの選択
- altテキスト設定

### border - ボーダー総合設定
- 幅、スタイル、色を統合
- 4辺の個別設定

### shadow - シャドウ設定
- box-shadow, text-shadowの設定
- X/Yオフセット、ぼかし、広がり、色
- プリセット対応

### transition - トランジション設定
- プロパティ、持続時間、タイミング関数、遅延

### grid - グリッドレイアウト設定
- 行数・列数、テンプレート、ギャップ
- ビジュアルエディタ

### url - URL入力
- プロトコル選択
- 内部リンク選択
- バリデーション

### custom-css - カスタムCSS
- コードエディタ
- シンタックスハイライト
- バリデーション
