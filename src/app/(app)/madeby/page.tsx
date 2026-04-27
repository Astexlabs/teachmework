import type { Metadata } from "next";
import { CrownBadge } from "./_components/crown-badge";

export const metadata: Metadata = { title: "Made By — TeachMeWork" };

const leader = {
  name: "Adelaja Ifeoluwa Emmanuel",
  matric: "ND/24/3210007",
  role: "Group Leader",
};

const members = [
  { name: "Arowolo Oluwasegun Daniel", matric: "ND/24/3210005" },
  { name: "Adewale Marvellous", matric: "ND/24/3210002" },
  { name: "Adekunle Muideen Adewale", matric: "ND/24/3210001" },
  { name: "Adesanya Opeyemi", matric: "ND/24/3210003" },
  { name: "Adesola Saheed Adewale", matric: "ND/24/3210004" },
  { name: "Bakare Opemipo Oluwafemi", matric: "ND/24/3210008" },
  { name: "Durojaye Ayomide Joshua", matric: "ND/24/3210009" },
  { name: "Nwachukwu Chidera Emmanuel", matric: "ND/24/3210006" },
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
          <li key={m.matric} className="flex items-center justify-between py-3 border-b border-zinc-100 last:border-0">
            <span className="text-sm font-medium text-zinc-900">{m.name}</span>
            <span className="text-xs text-zinc-400 ml-4 shrink-0">{m.matric}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
