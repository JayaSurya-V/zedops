import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { SettingCard as SettingCardType } from "../types";

interface SettingCardProps {
  setting: SettingCardType;
  onClick: () => void;
  variant?: 'default' | 'featured';
}

export function SettingCard({ setting, onClick, variant = 'default' }: SettingCardProps) {
  const isFeatured = variant === 'featured';
  const isModule = setting.category === 'module';
  const isTemplate = setting.category === 'template';
  const Icon = setting.icon;

  const getBackgroundColor = () => {
    if (isFeatured) return 'bg-rose-100 text-rose-700';
    if (isModule) return 'bg-blue-100 text-blue-700';
    if (isTemplate) return 'bg-orange-100 text-orange-700';
    return 'bg-primary/10 text-primary';
  };

  const getBorderColor = () => {
    if (isFeatured) return 'border-rose-200';
    if (isModule) return 'border-blue-200';
    if (isTemplate) return 'border-orange-200';
    return '';
  };

  const getBadgeColors = () => {
    if (isFeatured) return 'bg-rose-100 text-rose-700 border-rose-200';
    if (isModule) return 'bg-blue-100 text-blue-700 border-blue-200';
    if (isTemplate) return 'bg-orange-100 text-orange-700 border-orange-200';
    return 'bg-primary/10 text-primary border-primary';
  };

  return (
    <Card
      className={`group cursor-pointer ${getBorderColor()}`}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-start gap-4 pb-2">
        <div className={`p-2 rounded-lg ${getBackgroundColor()}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <CardTitle>{setting.title}</CardTitle>
          </div>
          <CardDescription>{setting.description}</CardDescription>
        </div>
      </CardHeader>
      {setting.tags.length > 0 && (
        <CardContent>
          <div className="flex gap-2 flex-wrap">
            {setting.tags.map((tag, index) => (
              <Badge
                key={index}
                className={`hover:opacity-80 transition-opacity ${getBadgeColors()}`}
              >
                {tag}
              </Badge>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
