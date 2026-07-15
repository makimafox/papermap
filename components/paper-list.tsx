import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { getCategory } from "@/lib/categories";
import { cn } from "@/lib/utils";
import type { Paper } from "@/lib/papers";

export function PaperList({
  papers,
  activeTitle,
  onSelect,
}: {
  papers: Paper[];
  activeTitle: string | null;
  onSelect: (title: string | null) => void;
}) {
  return (
    <div className="flex flex-col gap-8">
      {papers.map((paper) => (
        <div
          key={paper.Title}
          role="button"
          tabIndex={0}
          onClick={() =>
            onSelect(paper.Title === activeTitle ? null : paper.Title)
          }
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onSelect(paper.Title === activeTitle ? null : paper.Title);
            }
          }}
          className={cn(
            "flex flex-col items-start gap-2 rounded-lg p-6 text-left transition-colors",
            "hover:bg-muted",
            paper.Title === activeTitle && "bg-muted"
          )}
        >
          <span className="text-sm font-medium leading-snug text-foreground">
            {paper.Title}
          </span>
          <span className="line-clamp-2 text-xs text-muted-foreground">
            {paper.description}
          </span>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {paper.categories.map((category) => (
              <Badge key={category} variant="secondary">
                {getCategory(category).label}
              </Badge>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
            <span>{paper.authors[0]?.name}</span>
            {paper.authors.length > 1 && (
              <span>+{paper.authors.length - 1}</span>
            )}
            <span>·</span>
            <span>{paper.publication_date}</span>
            {paper.source && (
              <>
                <span>·</span>
                <span className="uppercase tracking-wide">
                  {paper.source === "arxiv" ? "arXiv" : "Blog"}
                </span>
              </>
            )}
          </div>
          {paper.Title === activeTitle && (
            <Link
              href={paper.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View paper
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
