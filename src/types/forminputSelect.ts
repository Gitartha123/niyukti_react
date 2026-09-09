import type { LucideIcon } from "lucide-react";
import type { SelectHTMLAttributes } from "react";

export interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    name: string;
    value?: string;
    onChange?: (
        e: React.ChangeEvent<HTMLSelectElement>
    ) => void;
    error?: string;
    icon?: LucideIcon;
    readOnly?: boolean;
}