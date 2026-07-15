/**
 * Curated category config shared by every source type (arXiv papers, company
 * blog posts, etc). Raw arXiv codes like "cs.AI" are too broad and overlap
 * on nearly every LLM paper, and don't mean anything for a blog post — so
 * content gets tagged with these ids instead, and this file is the single
 * place to add, rename, or recolor a category.
 */
export type CategoryConfig = {
  id: string;
  label: string;
  /** oklch hue angle in degrees; lightness/chroma are applied per-paper. */
  hue: number;
};

export const CATEGORIES: CategoryConfig[] = [
  { id: "agentic", label: "Agentic AI", hue: 255 },
  { id: "rag", label: "Retrieval-Augmented Generation", hue: 90 },
  { id: "context-engineering", label: "Context Engineering", hue: 200 },
  { id: "ocr", label: "OCR & Document AI", hue: 145 },
  { id: "safety", label: "Safety & Guardrails", hue: 25 },
  { id: "product", label: "Product", hue: 320 },
  { id: "research", label: "Research", hue: 60 },
  { id: "policy", label: "Policy & Partnerships", hue: 280 },
];

const BY_ID = new Map(CATEGORIES.map((category) => [category.id, category]));

export function getCategory(id: string): CategoryConfig {
  return BY_ID.get(id) ?? { id, label: id, hue: 0 };
}
