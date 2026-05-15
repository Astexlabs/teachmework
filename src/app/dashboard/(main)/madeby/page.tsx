import type { Metadata } from "next";
import { CrownBadge } from "./_components/crown-badge";

export const metadata: Metadata = { title: "Made By — TeachMeWork" };

const leader = {
  name: "Adelaja Ifeoluwa Emmanuel",
  matric: "ND/24/3210007",
  role: "Group Leader",
};

const members = [
  { name: "Okoro Ekene Joshua", matric: "P/ND/24/3210014" },
  { name: "Ame Osato Jessica", matric: "P/ND/24/3210004" },
  { name: "Nwanagu Arinze Favour", matric: "P/ND/24/3210053" },
  { name: "Kollie Blessing Tetee", matric: "P/ND/24/3210034" },
  { name: "Omega Uchechukwu Victor", matric: "P/ND/24/3210031" },
  { name: "Ganiyu Sodiq Ayomide", matric: "P/ND/24/3210080" },
  { name: "Clement Victor Chika", matric: "P/ND/24/3210002" },
  { name: "Ojute Nurudeen Omotayo", matric: "P/nd/24/3210049" },
  { name: "Adelaja Ifeoluwa Emmanuel", matric: "P/ND/24/3210007" },
];

export default function MadeByPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <p className="text-xs font-semibold text-zinc-400 uppercase mb-1">project</p>
      <h1 className="text-2xl font-bold text-zinc-900 mb-1">Made By</h1>
      <p className="text-sm text-zinc-500 mb-8">the people wey build this thing</p>

      <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-2xl mb-6">
        <CrownBadge />
        <div>
          <p className="text-sm font-semibold text-zinc-900">{leader.name}</p>
          <p className="text-xs text-zinc-500">{leader.matric}</p>
          <p className="text-xs font-medium text-amber-600 mt-0.5">{leader.role}</p>
        </div>
      </div>

      <ul className="space-y-3">
        {members.map((m) => (
          <li
            key={m.matric}
            className="flex items-center justify-between py-3 px-2 hover:bg-zinc-100 rounded-lg transition-colors border-b border-zinc-100 last:border-0"
          >
            <span className="text-sm font-medium text-zinc-900">{m.name}</span>
            <span className="text-xs text-zinc-400 ml-4 shrink-0">{m.matric}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
