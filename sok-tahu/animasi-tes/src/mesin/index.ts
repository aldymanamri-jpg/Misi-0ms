import { Jangkrik } from "./shorts/jangkrik";
import { Kambing } from "./shorts/kambing";
import { Kilat } from "./shorts/kilat";
import { Misi0ms1 } from "./shorts/misi0ms1";
import { Ketindihan } from "./shorts/ketindihan";
import { Nyamuk } from "./shorts/nyamuk";
import { Lubang } from "./shorts/lubang";
import { Melek } from "./shorts/melek";
export const MESIN: { id: string; s: { Comp: React.FC; frames: number } }[] = [
  { id: "M-Jangkrik", s: Jangkrik },
  { id: "M-Kambing", s: Kambing },
  { id: "M-Kilat", s: Kilat },
  { id: "M-Misi0ms1", s: Misi0ms1 },
  { id: "M-Ketindihan", s: Ketindihan },
  { id: "M-Nyamuk", s: Nyamuk },
  { id: "M-Lubang", s: Lubang },
  { id: "M-Melek", s: Melek },
];
