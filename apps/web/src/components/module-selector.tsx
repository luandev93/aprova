"use client";

import type { StudentModule } from "@/lib/use-selected-module";

/** Renders nothing for a single-module account — the tabs only earn their place once there's an actual choice to make. */
export function ModuleSelector({
  modules,
  selectedId,
  onSelect,
}: {
  modules: StudentModule[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  if (modules.length <= 1) return null;

  return (
    <div className="subject-tabs" role="tablist" aria-label="Módulo">
      {modules.map((module) => (
        <button
          key={module.id}
          type="button"
          role="tab"
          aria-selected={module.id === selectedId}
          className={module.id === selectedId ? "subject-tab active" : "subject-tab"}
          onClick={() => onSelect(module.id)}
        >
          {module.name}
        </button>
      ))}
    </div>
  );
}
