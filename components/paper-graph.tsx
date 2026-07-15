"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import ForceGraph2D, { type ForceGraphMethods } from "react-force-graph-2d";
import { forceX, forceY } from "d3-force-3d";

import { Badge } from "@/components/ui/badge";
import { getCategory } from "@/lib/categories";
import type { Paper } from "@/lib/papers";
import { buildPaperGraph } from "@/lib/papers";

const POPUP_WIDTH = 288;
const MUTED_NODE_COLOR = "oklch(0.88 0 0)";
const ACTIVE_RING_COLOR = "oklch(0.2 0 0)";
const MAX_ZOOM = 3;
const CLUSTER_RADIUS = 130;
const CLUSTER_STRENGTH = 0.4;

function nodeRadius(val: number | undefined) {
  return Math.sqrt(val ?? 1) * 3;
}

export function PaperGraph({
  papers,
  paperColors,
  activeTitle,
  activeCategory,
  onSelect,
}: {
  papers: Paper[];
  paperColors: Map<string, string>;
  activeTitle: string | null;
  activeCategory: string | null;
  onSelect: (title: string | null) => void;
}) {
  const graphData = useMemo(() => buildPaperGraph(papers), [papers]);
  const fgRef = useRef<ForceGraphMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [popup, setPopup] = useState<{ title: string; x: number; y: number } | null>(
    null
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!activeTitle) setPopup(null);
  }, [activeTitle]);

  useEffect(() => {
    const fg = fgRef.current;
    if (!fg) return;

    // Cluster nodes by category: each category gets a centroid arranged
    // around a circle, and a gentle x/y force pulls same-category nodes
    // toward their shared centroid — same idea as a force-directed
    // "community" layout, just with our categories as the communities.
    const categories = Array.from(
      new Set(graphData.nodes.map((node) => node.category))
    );
    const angleStep = (2 * Math.PI) / Math.max(categories.length, 1);
    const centroids = new Map(
      categories.map((category, i) => [
        category,
        {
          x: Math.cos(i * angleStep) * CLUSTER_RADIUS,
          y: Math.sin(i * angleStep) * CLUSTER_RADIUS,
        },
      ])
    );

    fg.d3Force(
      "clusterX",
      forceX((node: { category: string }) => centroids.get(node.category)?.x ?? 0).strength(
        CLUSTER_STRENGTH
      ) as never
    );
    fg.d3Force(
      "clusterY",
      forceY((node: { category: string }) => centroids.get(node.category)?.y ?? 0).strength(
        CLUSTER_STRENGTH
      ) as never
    );
    // Short link distance + mild repulsion keeps nodes within a cluster
    // close together, while the cluster force keeps clusters apart.
    fg.d3Force("charge")?.strength(-40);
    fg.d3Force("link")?.distance(35);
    fg.d3ReheatSimulation();
    // fgRef.current is only set once ForceGraph2D actually mounts (which
    // happens once `size` is known), so this must re-run once that
    // happens — depending on `graphData` alone would miss that mount.
  }, [graphData, size.width, size.height]);

  const popupPaper = popup
    ? papers.find((paper) => paper.Title === popup.title) ?? null
    : null;

  return (
    <div
      ref={containerRef}
      className="relative size-full rounded-lg bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:24px_24px]"
    >
      {size.width > 0 && size.height > 0 && (
        <ForceGraph2D
          ref={fgRef}
          width={size.width}
          height={size.height}
          graphData={graphData}
          nodeId="id"
          nodeLabel="title"
          nodeVal="val"
          linkColor={() => "oklch(0.87 0 0)"}
          linkWidth={1}
          backgroundColor="rgba(0,0,0,0)"
          cooldownTicks={100}
          onEngineStop={() => {
            fgRef.current?.zoomToFit(400, 56);
            window.setTimeout(() => {
              const zoom = fgRef.current?.zoom();
              if (zoom && zoom > MAX_ZOOM) fgRef.current?.zoom(MAX_ZOOM, 200);
            }, 420);
          }}
          nodeCanvasObject={(node, ctx) => {
            const dimmed =
              activeCategory !== null && node.category !== activeCategory;
            const fill = dimmed
              ? MUTED_NODE_COLOR
              : paperColors.get(node.id as string) ?? MUTED_NODE_COLOR;
            const radius = nodeRadius(node.val);

            ctx.beginPath();
            ctx.arc(node.x ?? 0, node.y ?? 0, radius, 0, 2 * Math.PI);
            ctx.fillStyle = fill;
            ctx.fill();

            if (node.id === activeTitle) {
              ctx.lineWidth = 2;
              ctx.strokeStyle = ACTIVE_RING_COLOR;
              ctx.stroke();
            }
          }}
          nodePointerAreaPaint={(node, color, ctx) => {
            const radius = nodeRadius(node.val);
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(node.x ?? 0, node.y ?? 0, radius, 0, 2 * Math.PI);
            ctx.fill();
          }}
          onNodeClick={(node, event) => {
            const title = node.id as string;
            if (title === activeTitle) {
              onSelect(null);
              return;
            }
            onSelect(title);
            const rect = containerRef.current?.getBoundingClientRect();
            const x = rect ? event.clientX - rect.left : 0;
            const y = rect ? event.clientY - rect.top : 0;
            setPopup({ title, x, y });
          }}
          onBackgroundClick={() => onSelect(null)}
        />
      )}
      {popupPaper && popup && (
        <div
          className="absolute z-10 flex flex-col gap-2 rounded-lg bg-popover p-4 text-popover-foreground shadow-lg"
          style={{
            width: POPUP_WIDTH,
            left: Math.min(
              Math.max(popup.x + 12, 8),
              Math.max(size.width - POPUP_WIDTH - 8, 8)
            ),
            top: Math.min(Math.max(popup.y + 12, 8), size.height - 8),
          }}
        >
          <span className="text-sm font-medium leading-snug">
            {popupPaper.Title}
          </span>
          <span className="text-xs text-muted-foreground">
            {popupPaper.description}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {popupPaper.categories.map((category) => (
              <Badge key={category} variant="secondary">
                {getCategory(category).label}
              </Badge>
            ))}
          </div>
          <a
            href={popupPaper.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            View paper
          </a>
        </div>
      )}
    </div>
  );
}
