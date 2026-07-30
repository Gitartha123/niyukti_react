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
    toggleFontSize: (fontSize: FontSize) => FontSize;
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

    // const toggleFontSize = (newFontSize: FontSize) => {
    //     setFontSize(newFontSize);
    //     return newFontSize;
    // };


    return (
        <ThemeContext.Provider
            value={{
                theme,
                fontSize,
                toggleTheme: (newTheme) => {
                    setTheme(newTheme);
                    return newTheme;
                },
                toggleFontSize: (newFontSize) => {
                    setFontSize(newFontSize);
                    return newFontSize;
                }
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);