"use client";

import { type KeyboardEvent, useSyncExternalStore } from "react";
import { tabs } from "@/charts";
import { HistoryChart } from "./HistoryChart";
import { RaceChart } from "./RaceChart";

const subscribe = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};

export function ChartTabs() {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => "",
  );
  const active = tabs.find((c) => c.id === hash) ?? tabs[0];

  const select = (id: string) => {
    history.replaceState(null, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(tabs.indexOf(active) + step + tabs.length) % tabs.length];
    select(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <>
      <div role="tablist" aria-label="Charts" className="mb-4 flex gap-1 overflow-x-auto border-b border-neutral-200" onKeyDown={onKeyDown}>
        {tabs.map((c) => (
          <button
            key={c.id}
            id={`tab-${c.id}`}
            role="tab"
            type="button"
            aria-selected={c === active}
            aria-controls={`panel-${c.id}`}
            tabIndex={c === active ? 0 : -1}
            onClick={() => select(c.id)}
            className="shrink-0 border-b-2 border-transparent px-3 py-2 text-sm font-medium text-neutral-600 hover:text-neutral-900 aria-selected:border-neutral-900 aria-selected:text-neutral-900"
          >
            {c.tab}
          </button>
        ))}
      </div>
      {tabs.map((c) => (
        <div key={c.id} id={`panel-${c.id}`} role="tabpanel" aria-labelledby={`tab-${c.id}`} hidden={c !== active}>
          {"places" in c ? <HistoryChart spec={c} /> : <RaceChart spec={c} active={c === active} />}
        </div>
      ))}
    </>
  );
}
