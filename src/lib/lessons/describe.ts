import type { SlideResponse, WidgetConfig } from "./schema";

const labels = (widget: WidgetConfig): Record<string, string> => {
  const out: Record<string, string> = {};
  const add = (items: { id: string; label: string }[]) => {
    for (const i of items) out[i.id] = i.label;
  };

  switch (widget.kind) {
    case "choice":
      add(widget.options);
      break;
    case "order":
      add(widget.items);
      break;
    case "match":
      add(widget.lefts);
      add(widget.rights);
      break;
    case "dragToSlot":
      add(widget.tokens);
      add(widget.slots);
      break;
    case "blanks":
      add(widget.bank);
      break;
    case "hotspot":
      add(widget.regions.map((r) => ({ id: r.id, label: r.label ?? r.id })));
      break;
  }
  return out;
};

/**
 * A learner's answer in words. Ids mean nothing to them in a transcript, and
 * mean little to the model either, so swap in the labels wherever we have them.
 */
export function describeResponse(widget: WidgetConfig, res: SlideResponse): string {
  const by = labels(widget);
  const name = (id: string) => by[id] ?? id;

  switch (res.kind) {
    case "choice":
    case "partition":
      return res.selected.map(name).join(", ") || "nothing";
    case "numeric":
      return Number.isFinite(res.value) ? String(res.value) : "nothing";
    case "order":
      return res.sequence.map(name).join(" → ");
    case "match":
      return res.pairs.map((p) => `${name(p.left)} = ${name(p.right)}`).join(", ");
    case "expression":
      return res.text || "nothing";
  }
}
