import {
  Bell,
  BookOpen,
  Calendar,
  Clock,
  Eye,
  FlaskConical,
  MapPin,
  Pill,
  Shield,
} from "lucide-react";

const ICONS = {
  pill: Pill,
  clock: Clock,
  bell: Bell,
  book: BookOpen,
  shield: Shield,
  calendar: Calendar,
  flask: FlaskConical,
  pin: MapPin,
  eye: Eye,
};

// Stroke icon for a feature (pill, clock, bell, ...). Sized/coloured by CSS.
export function NavIcon({ name }) {
  const Icon = ICONS[name];
  return Icon ? <Icon aria-hidden="true" /> : null;
}

// Select a feature, then bring it into view below the sticky header.
export function goToFeature(id, onSelect) {
  onSelect(id);
  requestAnimationFrame(() => {
    const el = document.getElementById("feature-body");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}
