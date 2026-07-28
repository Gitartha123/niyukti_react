import type { LucideIcon } from "lucide-react";
import type { InputHTMLAttributes } from "react";

export interface FormDateProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    name: string;
    value?: string;
    onChange?: (
        e: React.ChangeEvent<HTMLInputElement>
    ) => void;
    error?: string;
    icon?: LucideIcon;
}