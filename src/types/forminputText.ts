import type { LucideIcon } from "lucide-react";
import type { InputHTMLAttributes } from "react";

export interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    name: string;
    type?: string;
    placeholder?: string;
    value?: string;
    onChange?: (
        e: React.ChangeEvent<HTMLInputElement>
    ) => void;
    error?: string;
    icon?: LucideIcon;
    tooltip?: React.ReactNode;
}