import type { IconType } from "react-icons";
import {
  SiArduino,
  SiC,
  SiCplusplus,
  SiDart,
  SiEspressif,
  SiFirebase,
  SiFlutter,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiSupabase,
  SiTypescript,
  SiVercel,
} from "react-icons/si";

export interface SkillItem {
  name: string;
  icon: IconType;
}

export const skills: SkillItem[] = [
  { name: "Flutter", icon: SiFlutter },
  { name: "Dart", icon: SiDart },
  { name: "C++", icon: SiCplusplus },
  { name: "C", icon: SiC },
  { name: "ESP32", icon: SiEspressif },
  { name: "Arduino", icon: SiArduino },
  { name: "Next.js", icon: SiNextdotjs },
  { name: "TypeScript", icon: SiTypescript },
  { name: "Node.js", icon: SiNodedotjs },
  { name: "PostgreSQL", icon: SiPostgresql },
  { name: "Supabase", icon: SiSupabase },
  { name: "Firebase", icon: SiFirebase },
  { name: "Vercel", icon: SiVercel },
];
