import React from 'react';
import { 
  Landmark, Percent, TrendingUp, Coins, Home, Scale, Flame, Droplet, Calendar, Ruler, Globe, Star, Clock, Info
} from 'lucide-react';

const iconMap: Record<string, React.ComponentType<any>> = {
  Landmark,
  Percent,
  TrendingUp,
  Coins,
  Home,
  Scale,
  Flame,
  Droplet,
  Calendar,
  Ruler,
  Globe,
  Star,
  Clock,
  Info
};

interface LucideIconProps {
  name: string;
  className?: string;
  size?: number;
}

export const LucideIcon: React.FC<LucideIconProps> = ({ name, className, size = 20 }) => {
  const IconComponent = iconMap[name];
  if (!IconComponent) {
    return <Info className={className} size={size} />;
  }
  return <IconComponent className={className} size={size} />;
};
