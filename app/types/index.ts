import type { IconType } from "react-icons";

export type ProjectPlatform = "mobile" | "desktop" | "web" | "hardware";

export interface Project {
  imageUrl: string;
  altText: string;
  platform: ProjectPlatform;
  isNew?: boolean;
  isDeveloping?: boolean;
  isPrivate?: boolean;
  title: string;
  description?: string;
  features: string[];
  techStack?: string[];
  viewLink?: string;
  playStoreLink?: string;
  githubLink?: string;
  longDescription?: string;
}

export interface CategoryInfo {
  name: string;
  slug: string;
  description: string;
  longDescription?: string;
}

export interface Skill {
  name: string;
  icon?: IconType;
  iconifyIcon?: string;
  color?: string;
}
