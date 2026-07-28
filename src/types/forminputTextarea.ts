import type { LucideIcon } from "lucide-react";
import type { TextareaHTMLAttributes } from "react";

export interface FormTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    name: string;
    placeholder?: string;
    value?: string;
    onChange?: (
        e: React.ChangeEvent<HTMLTextAreaElement>
    ) => void;
    error?: string;
    icon?: LucideIcon;
}