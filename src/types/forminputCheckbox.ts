import type { LucideIcon } from "lucide-react";
import type { InputHTMLAttributes } from "react";

export interface FormCheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    name: string;
    checked?: boolean;
    onChange?: (
        e: React.ChangeEvent<HTMLInputElement>
    ) => void;
    error?: string;
    icon?: LucideIcon;
}