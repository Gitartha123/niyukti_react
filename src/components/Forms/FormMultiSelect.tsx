import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, X, Check } from "lucide-react";

interface Option {
    label: string;
    value: string | number;
}

interface FormMultiSelectProps {
    label?: string;
    options: Option[];
    selectedValues: (string | number)[];
    onChange: (values: (string | number)[]) => void;
    placeholder?: string;
    icon?: React.ElementType;
    error?: string;
    required?: boolean;
}

const FormMultiSelect: React.FC<FormMultiSelectProps> = ({
    label,
    options,
    selectedValues,
    onChange,
    placeholder = "Select options...",
    icon: Icon,
    error,
    required
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const toggleOption = (value: string | number) => {
        if (selectedValues.includes(value)) {
            onChange(selectedValues.filter(v => v !== value));
        } else {
            onChange([...selectedValues, value]);
        }
    };

    const removeOption = (e: React.MouseEvent, value: string | number) => {
        e.stopPropagation();
        onChange(selectedValues.filter(v => v !== value));
    };

    const selectedOptions = options.filter(opt => selectedValues.includes(opt.value));

    return (
        <div className="space-y-2" ref={containerRef}>
            {label && (
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}

            <div className="relative">
                {Icon && (
                    <Icon
                        size={20}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 z-10"
                    />
                )}

                <div
                    onClick={() => setIsOpen(!isOpen)}
                    className={`
                        w-full rounded-lg border min-h-[48px]
                        ${error ? "border-red-500" : "border-slate-300 dark:border-slate-700"}
                        bg-white dark:bg-slate-800
                        p-2 ${Icon ? "pl-10" : "pl-3"} pr-10
                        cursor-pointer flex flex-wrap gap-2 items-center
                        focus:outline-none focus:ring-2 focus:ring-blue-500 transition
                    `}
                >
                    {selectedOptions.length === 0 ? (
                        <span className="text-slate-500 dark:text-slate-400 py-1">
                            {placeholder}
                        </span>
                    ) : (
                        selectedOptions.map(opt => (
                            <span
                                key={opt.value}
                                className="flex items-center gap-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-md text-sm"
                            >
                                {opt.label}
                                <button
                                    onClick={(e) => removeOption(e, opt.value)}
                                    className="hover:bg-blue-200 dark:hover:bg-blue-800 rounded-full p-0.5 transition"
                                >
                                    <X size={14} />
                                </button>
                            </span>
                        ))
                    )}
                </div>

                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <ChevronDown size={20} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </div>

                {isOpen && (
                    <div className="absolute z-20 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg shadow-lg max-h-60 overflow-auto">
                        {options.length === 0 ? (
                            <div className="p-3 text-slate-500 text-sm text-center">No options available</div>
                        ) : (
                            options.map(opt => {
                                const isSelected = selectedValues.includes(opt.value);
                                return (
                                    <div
                                        key={opt.value}
                                        onClick={() => toggleOption(opt.value)}
                                        className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                                    >
                                        <span className={`text-sm ${isSelected ? "text-blue-600 dark:text-blue-400 font-medium" : "text-slate-700 dark:text-slate-300"}`}>
                                            {opt.label}
                                        </span>
                                        {isSelected && <Check size={16} className="text-blue-600 dark:text-blue-400" />}
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
    );
};

export default FormMultiSelect;
