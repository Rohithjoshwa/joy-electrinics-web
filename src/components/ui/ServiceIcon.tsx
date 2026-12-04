import {
  Cpu,
  Monitor,
  Music,
  ShieldCheck,
  Sliders,
  Speaker,
  Tv,
  Wifi,
  Wrench,
  Zap,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Tv,
  Monitor,
  Wifi,
  Sliders,
  Zap,
  Wrench,
  Music,
  Speaker,
  Cpu,
  ShieldCheck,
};

export function ServiceIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] || Tv;
  return <Icon className={className} aria-hidden="true" />;
}
