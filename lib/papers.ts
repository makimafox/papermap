import { getCategory } from "@/lib/categories";

export type PaperAuthor = {
  name: string;
  affiliation: string;
  email: string;
};

export type Paper = {
  Title: string;
  description: string;
  link: string;
  authors: PaperAuthor[];
  /** Ids from the shared config in lib/categories.ts. First entry is primary. */
  categories: string[];
  publication_date: string;
  keywords: string[];
  /** Where this entry came from — an arXiv paper or a company blog post. */
  source?: "arxiv" | "blog";
};

export type PaperGraphNode = {
  id: string;
  title: string;
  link: string;
  category: string;
  val: number;
};

export type PaperGraphLink = {
  source: string;
  target: string;
  category: string;
};

const PASTEL_CHROMA = 0.12;
// Individual papers within a category are told apart by lightness — a
// light and a dark shade of the same hue — rather than by hue alone.
const LIGHT_SHADE = 0.82;
const DARK_SHADE = 0.58;
const MID_SHADE = 0.7;

/** A paper's primary category drives its color/cluster grouping. */
export function primaryCategory(paper: Paper): string {
  return paper.categories[0] ?? "research";
}

/**
 * Assigns each category its configured pastel hue (lib/categories.ts), and
 * each paper within that category a distinct lightness of that hue (e.g.
 * one paper in light red, another in dark red) — so nodes are grouped by
 * color at a glance while individual papers stay visually distinguishable.
 */
export function paperColorMap(
  papers: Paper[]
): { paperColors: Map<string, string>; categoryColors: Map<string, string> } {
  const byCategory = new Map<string, Paper[]>();
  for (const paper of papers) {
    const category = primaryCategory(paper);
    const group = byCategory.get(category) ?? [];
    group.push(paper);
    byCategory.set(category, group);
  }

  const paperColors = new Map<string, string>();
  const categoryColors = new Map<string, string>();
  for (const [category, group] of byCategory) {
    const { hue } = getCategory(category);
    categoryColors.set(category, `oklch(${MID_SHADE} ${PASTEL_CHROMA} ${hue})`);
    group.forEach((paper, i) => {
      const lightness =
        group.length === 1
          ? MID_SHADE
          : LIGHT_SHADE - (i / (group.length - 1)) * (LIGHT_SHADE - DARK_SHADE);
      paperColors.set(
        paper.Title,
        `oklch(${lightness.toFixed(3)} ${PASTEL_CHROMA} ${hue})`
      );
    });
  }

  return { paperColors, categoryColors };
}

/**
 * Categories now come from a small curated config shared across sources
 * (see lib/categories.ts), so — unlike raw arXiv codes — any overlap
 * between two papers' category tags is already a meaningful signal, and
 * every category is worth graphing on.
 */
export function buildPaperGraph(papers: Paper[]): {
  nodes: PaperGraphNode[];
  links: PaperGraphLink[];
} {
  const nodes: PaperGraphNode[] = papers.map((paper) => ({
    id: paper.Title,
    title: paper.Title,
    link: paper.link,
    category: primaryCategory(paper),
    val: 1 + paper.keywords.length * 0.3,
  }));

  const links: PaperGraphLink[] = [];
  for (let i = 0; i < papers.length; i++) {
    for (let j = i + 1; j < papers.length; j++) {
      const shared = papers[i].categories.filter((category) =>
        papers[j].categories.includes(category)
      );
      if (shared.length > 0) {
        links.push({
          source: papers[i].Title,
          target: papers[j].Title,
          category: shared[0],
        });
      }
    }
  }

  return { nodes, links };
}
