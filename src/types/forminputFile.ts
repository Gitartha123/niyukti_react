import type { LucideIcon } from "lucide-react";
import type { InputHTMLAttributes } from "react";

export interface FormFileProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    name: string;
    error?: string;
    icon?: LucideIcon;
    onChange?: (
        e: React.ChangeEvent<HTMLInputElement>
    ) => void;
}