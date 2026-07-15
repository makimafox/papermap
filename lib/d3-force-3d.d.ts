declare module "d3-force-3d" {
  export interface ForceXY<NodeDatum> {
    (alpha: number): void;
    strength(strength: number | ((node: NodeDatum) => number)): ForceXY<NodeDatum>;
    x(x: number | ((node: NodeDatum) => number)): ForceXY<NodeDatum>;
    y(y: number | ((node: NodeDatum) => number)): ForceXY<NodeDatum>;
    initialize(nodes: NodeDatum[]): void;
  }

  export function forceX<NodeDatum>(
    x?: number | ((node: NodeDatum) => number)
  ): ForceXY<NodeDatum>;
  export function forceY<NodeDatum>(
    y?: number | ((node: NodeDatum) => number)
  ): ForceXY<NodeDatum>;
}
