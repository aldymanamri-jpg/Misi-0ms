import { Jangkrik } from "./shorts/jangkrik";
import { Kambing } from "./shorts/kambing";
import { Kilat } from "./shorts/kilat";
export const MESIN: { id: string; s: { Comp: React.FC; frames: number } }[] = [
  { id: "M-Jangkrik", s: Jangkrik },
  { id: "M-Kambing", s: Kambing },
  { id: "M-Kilat", s: Kilat },
];
