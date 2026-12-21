import React, { Suspense } from "react";
import { TreeExperience } from "@/components/tree/TreeExperience";

export default function TreePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-[#0F1813] text-[#F5EFE6] flex items-center justify-center">
          <div className="text-center space-y-2">
            <p className="font-serif italic text-3xl">Everpine</p>
            <p className="text-xs opacity-65">Preparing your 3D tree...</p>
          </div>
        </div>
      }
    >
      <TreeExperience />
    </Suspense>
  );
}
