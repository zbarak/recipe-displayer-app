import {
  Cake,
  CakeSlice,
  Cookie,
  CookingPot,
  Croissant,
  Folder,
  IceCreamCone,
  Layers,
  LayoutGrid,
  Salad,
  Soup,
  Wheat,
  type LucideIcon,
} from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  Cakes: Cake,
  'Pies, Tarts & Crumbles': CakeSlice,
  'Cookies & Bites': Cookie,
  'Sweet Pastries': Croissant,
  'Breads & Rolls': Wheat,
  'Savory Mains': CookingPot,
  Soups: Soup,
  Sides: Salad,
  'Basics, Doughs & Fillings': Layers,
  'Ice Cream': IceCreamCone,
}

export function CategoryIcon({ name, className }: { name: string | null; className?: string }) {
  const Icon = name === null ? LayoutGrid : (icons[name] ?? Folder)
  return <Icon className={className} aria-hidden="true" />
}
