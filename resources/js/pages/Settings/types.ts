import { ReactNode } from 'react';
import type { LucideIcon } from "lucide-react";

export interface SettingCard {
  icon: LucideIcon;
  title: string;
  description: string;
  link: string;
  category: 'system' | 'module' | 'template';
  tags: string[];
  featured?: boolean;
  permission?: string;
}
