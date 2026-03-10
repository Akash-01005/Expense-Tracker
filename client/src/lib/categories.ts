import {
    Banknote,
    CreditCard,
    Shirt,
    Bus,
    Package,
    Film,
    Dumbbell,
    UtensilsCrossed,
    GraduationCap,
    Sofa,
    Smartphone,
    Gift,
    CircleDollarSign,
    Scissors,
    Home,
    Lamp,
    Shield,
    Wifi,
    TrendingUp,
    Stethoscope,
    HelpCircle,
    SprayCan,
    Map,
    Plane,
    AlertTriangle,
    Zap,
    Printer,
    ShoppingBag,
    ShoppingCart,
    type LucideIcon,
} from "lucide-react";

export interface CategoryConfig {
    label: string;
    icon: LucideIcon;
    color: string;
    bg: string;
}

export const CATEGORY_CONFIG: Record<string, CategoryConfig> = {
    "Cash Withdrawal": {
        label: "Cash Withdrawal",
        icon: Banknote,
        color: "text-emerald-600",
        bg: "bg-emerald-500/10",
    },
    "Charges": {
        label: "Charges",
        icon: CreditCard,
        color: "text-red-500",
        bg: "bg-red-500/10",
    },
    "Clothing": {
        label: "Clothing",
        icon: Shirt,
        color: "text-fuchsia-500",
        bg: "bg-fuchsia-500/10",
    },
    "Commute": {
        label: "Commute",
        icon: Bus,
        color: "text-blue-500",
        bg: "bg-blue-500/10",
    },
    "Courier": {
        label: "Courier",
        icon: Package,
        color: "text-amber-700",
        bg: "bg-amber-700/10",
    },
    "Education": {
        label: "Education",
        icon: GraduationCap,
        color: "text-blue-600",
        bg: "bg-blue-600/10",
    },
    "Entertainment": {
        label: "Entertainment",
        icon: Film,
        color: "text-pink-500",
        bg: "bg-pink-500/10",
    },
    "Fitness": {
        label: "Fitness",
        icon: Dumbbell,
        color: "text-orange-500",
        bg: "bg-orange-500/10",
    },
    "Food": {
        label: "Food",
        icon: UtensilsCrossed,
        color: "text-orange-500",
        bg: "bg-orange-500/10",
    },
    "Food & Grocery": {
        label: "Food & Grocery",
        icon: UtensilsCrossed,
        color: "text-orange-500",
        bg: "bg-orange-500/10",
    },
    "Furnishing": {
        label: "Furnishing",
        icon: Sofa,
        color: "text-amber-600",
        bg: "bg-amber-600/10",
    },
    "Gadgets": {
        label: "Gadgets",
        icon: Smartphone,
        color: "text-slate-600",
        bg: "bg-slate-600/10",
    },
    "Gift": {
        label: "Gift",
        icon: Gift,
        color: "text-rose-500",
        bg: "bg-rose-500/10",
    },
    "Gold": {
        label: "Gold",
        icon: CircleDollarSign,
        color: "text-yellow-500",
        bg: "bg-yellow-500/10",
    },
    "Grooming": {
        label: "Grooming",
        icon: Scissors,
        color: "text-violet-500",
        bg: "bg-violet-500/10",
    },
    "Grocery": {
        label: "Grocery",
        icon: ShoppingCart,
        color: "text-green-500",
        bg: "bg-green-500/10",
    },
    "House Rent": {
        label: "House Rent",
        icon: Home,
        color: "text-indigo-500",
        bg: "bg-indigo-500/10",
    },
    "Household": {
        label: "Household",
        icon: Lamp,
        color: "text-teal-500",
        bg: "bg-teal-500/10",
    },
    "Insurance": {
        label: "Insurance",
        icon: Shield,
        color: "text-sky-600",
        bg: "bg-sky-600/10",
    },
    "Internet": {
        label: "Internet",
        icon: Wifi,
        color: "text-cyan-500",
        bg: "bg-cyan-500/10",
    },
    "Investments": {
        label: "Investments",
        icon: TrendingUp,
        color: "text-emerald-500",
        bg: "bg-emerald-500/10",
    },
    "Medical": {
        label: "Medical",
        icon: Stethoscope,
        color: "text-red-600",
        bg: "bg-red-600/10",
    },
    "Misc": {
        label: "Misc",
        icon: HelpCircle,
        color: "text-gray-500",
        bg: "bg-gray-500/10",
    },
    "Shopping": {
        label: "Shopping",
        icon: ShoppingBag,
        color: "text-purple-500",
        bg: "bg-purple-500/10",
    },
    "Toiletries & Household": {
        label: "Toiletries & Household",
        icon: SprayCan,
        color: "text-lime-600",
        bg: "bg-lime-600/10",
    },
    "Tour": {
        label: "Tour",
        icon: Map,
        color: "text-sky-500",
        bg: "bg-sky-500/10",
    },
    "Travel": {
        label: "Travel",
        icon: Plane,
        color: "text-blue-600",
        bg: "bg-blue-600/10",
    },
    "Unexpected": {
        label: "Unexpected",
        icon: AlertTriangle,
        color: "text-amber-500",
        bg: "bg-amber-500/10",
    },
    "Utility Bills": {
        label: "Utility Bills",
        icon: Zap,
        color: "text-yellow-600",
        bg: "bg-yellow-600/10",
    },
    "Xerox": {
        label: "Xerox",
        icon: Printer,
        color: "text-neutral-600",
        bg: "bg-neutral-600/10",
    },
};

const FALLBACK_CONFIG: CategoryConfig = {
    label: "Other",
    icon: HelpCircle,
    color: "text-gray-500",
    bg: "bg-gray-500/10",
};

export function getCategoryConfig(category: string): CategoryConfig {
    return CATEGORY_CONFIG[category] ?? FALLBACK_CONFIG;
}
