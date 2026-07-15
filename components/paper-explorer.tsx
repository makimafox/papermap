"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";

import { CategoryLegend } from "@/components/category-legend";
import { PaperList } from "@/components/paper-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getCategory } from "@/lib/categories";
import { paperColorMap, primaryCategory } from "@/lib/papers";
import type { Paper } from "@/lib/papers";

const PaperGraph = dynamic(
  () => import("@/components/paper-graph").then((mod) => mod.PaperGraph),
  { ssr: false }
);

export function PaperExplorer({ papers }: { papers: Paper[] }) {
  const [activeTitle, setActiveTitle] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  // Always derived from the full, unfiltered corpus so a category's color
  // never shifts just because the user searched or filtered — that
  // stability is what makes the legend trustworthy.
  const { paperColors, categoryColors } = useMemo(
    () => paperColorMap(papers),
    [papers]
  );

  const legendCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const paper of papers) {
      const category = primaryCategory(paper);
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([category, count]) => ({
        category,
        label: getCategory(category).label,
        count,
        color: categoryColors.get(category) ?? "oklch(0.7 0 0)",
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [papers, categoryColors]);

  const filteredPapers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return papers.filter((paper) => {
      // Search against what the user actually sees: the title/description/
      // keywords text, plus each category's display label (not its raw id —
      // otherwise typing text straight off a visible badge, like "Document
      // AI", could silently match nothing).
      const matchesQuery =
        !q ||
        [
          paper.Title,
          paper.description,
          ...paper.keywords,
          ...paper.categories.map((category) => getCategory(category).label),
        ]
          .join(" ")
          .toLowerCase()
          .includes(q);
      const matchesCategory =
        !activeCategory || paper.categories.includes(activeCategory);
      return matchesQuery && matchesCategory;
    });
  }, [papers, query, activeCategory]);

  const hasActiveFilters = query.trim() !== "" || activeCategory !== null;

  const clearFilters = () => {
    setQuery("");
    setActiveCategory(null);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-8 p-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-medium text-foreground">Papermap</h1>
        <p className="text-sm text-muted-foreground">
          {papers.length} paper{papers.length === 1 ? "" : "s"} — click a node
          or category to explore.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search papers by title, keyword, or category…"
          className="max-w-sm border-none bg-muted shadow-none focus-visible:ring-1"
        />
        <CategoryLegend
          categories={legendCategories}
          activeCategory={activeCategory}
          onSelect={setActiveCategory}
        />
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>
      {filteredPapers.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm font-medium text-foreground">
            No papers match this filter.
          </p>
          <p className="text-sm text-muted-foreground">
            Try a different search term or category.
          </p>
          <Button variant="outline" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-1 gap-10">
          <div className="min-h-0">
            <PaperGraph
              papers={filteredPapers}
              paperColors={paperColors}
              activeTitle={activeTitle}
              activeCategory={activeCategory}
              onSelect={setActiveTitle}
            />
          </div>
          <ScrollArea className="min-h-0">
            <PaperList
              papers={filteredPapers}
              activeTitle={activeTitle}
              onSelect={setActiveTitle}
            />
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
