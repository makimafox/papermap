import { PaperExplorer } from "@/components/paper-explorer";
import papers from "@/public/paper_metadata.json";
import type { Paper } from "@/lib/papers";

export default function Home() {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
      <PaperExplorer papers={papers as Paper[]} />
    </div>
  );
}
