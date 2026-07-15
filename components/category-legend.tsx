"use client";

import { cn } from "@/lib/utils";

export function CategoryLegend({
  categories,
  activeCategory,
  onSelect,
}: {
  categories: { category: string; label: string; color: string; count: number }[];
  activeCategory: string | null;
  onSelect: (category: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {categories.map(({ category, label, color, count }) => (
        <button
          key={category}
          type="button"
          onClick={() =>
            onSelect(category === activeCategory ? null : category)
          }
          className={cn(
            "flex items-center gap-1.5 text-xs text-muted-foreground transition-opacity",
            activeCategory && category !== activeCategory && "opacity-40"
          )}
        >
          <span
            className="size-2.5 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span
            className={cn(
              category === activeCategory && "font-medium text-foreground"
            )}
          >
            {label}
          </span>
          <span className="text-muted-foreground/70">{count}</span>
        </button>
      ))}
    </div>
  );
}
