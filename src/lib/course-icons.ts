import {
  Atom01Icon,
  Chemistry01Icon,
  ChartLineData01Icon,
  ChartLineData02Icon,
  CodeIcon,
  DnaIcon,
  FallingStarIcon,
  PiIcon,
  Robot01Icon,
  RulerIcon,
} from "@hugeicons/core-free-icons";

export const courseIcons = {
  physics: Atom01Icon,
  chemistry: Chemistry01Icon,
  math: PiIcon,
  dataScience: ChartLineData01Icon,
  statistics: ChartLineData02Icon,
  robotics: Robot01Icon,
  biology: DnaIcon,
  code: CodeIcon,
  engineering: RulerIcon,
  astronomy: FallingStarIcon,
} as const;

export type CourseIconKey = keyof typeof courseIcons;

export function courseIcon(key: string) {
  return courseIcons[key as CourseIconKey] ?? PiIcon;
}
