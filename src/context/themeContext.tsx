import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

type Theme = "light" | "dark";
type FontSize = "sm" | "md" | "lg";

interface ThemeContextType {
    theme: Theme;
    fontSize: FontSize;
    toggleTheme: (newTheme: Theme) => Theme;
    increaseFont: () => void;
    decreaseFont: () => void;
}

const ThemeContext = createContext<ThemeContextType>(null!);

export const ThemeProvider = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    const [theme, setTheme] = useState<Theme>(() => {

        const saved = localStorage.getItem("theme");

        if (saved === "dark") {
            return "dark";
        }

        return "light";

    });
    const [fontSize, setFontSize] = useState<FontSize>("md");

    useEffect(() => {
        document.documentElement.classList.toggle(
            "dark",
            theme === "dark"
        );

        document.documentElement.dataset.font = fontSize;
    }, [theme, fontSize]);

    const increaseFont = () => {
        setFontSize((prev) => {
            if (prev === "sm") return "md";
            if (prev === "md") return "lg";
            return "lg";
        });
    };

    const decreaseFont = () => {
        setFontSize((prev) => {
            if (prev === "lg") return "md";
            if (prev === "md") return "sm";
            return "sm";
        });
    };

    return (
        <ThemeContext.Provider
            value={{
                theme,
                fontSize,
                toggleTheme: (newTheme) => {
                    setTheme(newTheme);
                    return newTheme;
                },
                increaseFont,
                decreaseFont,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);