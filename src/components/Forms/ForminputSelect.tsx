import React, { useState, useRef, useEffect } from 'react';
import type { FormSelectProps } from "../../types/forminputSelect";
import { AlertCircle, ChevronDown, Search } from "lucide-react";

const FormSelect: React.FC<FormSelectProps> = ({
    label,
    name,
    value,
    onChange,
    error,
    icon: Icon,
    children,
    required,
    ...props
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Extract options from children
    const options = React.Children.toArray(children).map(child => {
        if (React.isValidElement(child) && child.type === 'option') {
            const props = child.props as React.OptionHTMLAttributes<HTMLOptionElement>;
            return {
                value: props.value,
                label: props.children,
                disabled: props.disabled
            };
        }
        return null;
    }).filter(Boolean) as { value: string | number; label: React.ReactNode; disabled?: boolean }[];

    const filteredOptions = options.filter(opt => 
        String(opt.label).toLowerCase().includes(searchTerm.toLowerCase())
    );

    const selectedOption = options.find(opt => String(opt.value) === String(value));

    const handleSelect = (val: string | number) => {
        if (onChange) {
            // Create synthetic event
            const event = {
                target: {
                    name,
                    value: String(val)
                }
            } as React.ChangeEvent<HTMLSelectElement>;
            onChange(event);
        }
        setIsOpen(false);
        setSearchTerm("");
    };

    return (
        <div className="space-y-2" ref={dropdownRef}>
            {label && (
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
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
                    className={`
                        w-full rounded-lg border 
                        ${error ? 'border-red-500 dark:border-red-500' : 'border-slate-300 dark:border-slate-700'}
                        bg-white dark:bg-slate-800 p-3
                        ${Icon ? "pl-10" : ""}
                        text-slate-900 dark:text-white cursor-pointer
                        flex items-center justify-between
                        transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                        ${(props.disabled || props.readOnly) ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-900' : ''}
                    `}
                    onClick={() => {
                        if (!props.disabled && !props.readOnly) setIsOpen(!isOpen);
                    }}
                    tabIndex={props.disabled || props.readOnly ? -1 : 0}
                    onKeyDown={(e) => {
                        if (props.disabled || props.readOnly) return;
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setIsOpen(!isOpen);
                        }
                    }}
                >
                    <span className={!selectedOption || !selectedOption.value ? "text-slate-400" : "truncate"}>
                        {selectedOption && selectedOption.label ? selectedOption.label : "Select an option..."}
                    </span>
                    <ChevronDown size={18} className="text-slate-400 shrink-0" />
                </div>

                {/* Dropdown Menu */}
                {isOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg max-h-60 flex flex-col">
                        <div className="p-2 border-b border-slate-200 dark:border-slate-700 shrink-0">
                            <div className="relative">
                                <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input 
                                    type="text" 
                                    className="w-full pl-8 pr-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white"
                                    placeholder="Search..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                    autoFocus
                                />
                            </div>
                        </div>
                        <ul className="py-1 overflow-y-auto flex-1">
                            {filteredOptions.length > 0 ? filteredOptions.map((opt, idx) => (
                                <li 
                                    key={idx}
                                    className={`
                                        px-3 py-2 text-sm cursor-pointer
                                        ${opt.disabled ? 'text-slate-400 cursor-not-allowed bg-slate-50 dark:bg-slate-900/50' : 'text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700'}
                                        ${String(opt.value) === String(value) ? 'bg-blue-50 dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-medium' : ''}
                                    `}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (!opt.disabled) handleSelect(opt.value);
                                    }}
                                >
                                    {opt.label}
                                </li>
                            )) : (
                                <li className="px-3 py-4 text-sm text-center text-slate-500">No results found</li>
                            )}
                        </ul>
                    </div>
                )}
            </div>

            {error && (
                <div className="flex items-start gap-1.5 mt-1.5 text-sm text-red-600 dark:text-red-400 font-medium">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{error}</span>
                </div>
            )}
            
            {/* Hidden native input for form submission */}
            <input 
                type="text" 
                name={name} 
                value={value || ''} 
                onChange={() => {}} 
                className="opacity-0 w-0 h-0 absolute -z-10 pointer-events-none"
                tabIndex={-1}
                aria-hidden="true"
            />
        </div>
    );
};

export default FormSelect;