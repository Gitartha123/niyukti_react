import type { LucideIcon } from "lucide-react";
import type { InputHTMLAttributes } from "react";

export interface FormRadioProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    name: string;
    value?: string;
    checked?: boolean;
    onChange?: (
        e: React.ChangeEvent<HTMLInputElement>
    ) => void;
    error?: string;
    icon?: LucideIcon;
}

