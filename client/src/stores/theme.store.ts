import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeColor = "green" | "blue" | "orange" | "purple" | "rose";

interface ThemeState {
    color: ThemeColor;
    setColor: (color: ThemeColor) => void;
}

const useThemeStore = create<ThemeState>()(
    persist(
        (set) => ({
            color: "green",
            setColor: (color) => {
                document.documentElement.setAttribute("data-theme", color);
                set({ color });
            },
        }),
        {
            name: "theme-store",
            onRehydrate: () => (state) => {
                if (state?.color) {
                    document.documentElement.setAttribute("data-theme", state.color);
                }
            },
        }
    )
);

export { useThemeStore };
