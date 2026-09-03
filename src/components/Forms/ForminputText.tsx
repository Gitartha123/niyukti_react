import type { FormInputProps } from "../../types/forminputText";
import { AlertCircle } from "lucide-react";

const FormInput: React.FC<FormInputProps> = ({
    label,
    name,
    type = "text",
    placeholder,
    value,
    onChange,
    error,
    icon: Icon,
    required,
    tooltip,
    ...props
}) => {
    return (
        <div className="space-y-2">
            {label && (
                <div className="flex items-center">
                    <label
                        htmlFor={name}
                        className="
                            text-sm font-medium
                            text-slate-700
                            dark:text-slate-300
                        "
                    >
                        {label}
                        {required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    {tooltip && tooltip}
                </div>
            )}

            <div className="relative">
                {Icon && (
                    <Icon
                        size={20}
                        className="
                            absolute left-3 top-1/2
                            -translate-y-1/2

                            text-slate-400
                            dark:text-slate-500
                        "
                    />
                )}

                <input
                    id={name}
                    name={name}
                    type={type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    className={`
                        w-full rounded-lg

                        border ${error ? 'border-red-500 dark:border-red-500' : 'border-slate-300 dark:border-slate-700'}
                        
                        bg-white dark:bg-slate-800

                        p-3

                        ${
                            Icon
                                ? "pl-10"
                                : ""
                        }

                        text-slate-900
                        dark:text-white

                        placeholder:text-slate-400

                        focus:outline-none
                        focus:ring-2
                        ${error ? 'focus:ring-red-500/20 focus:border-red-500' : 'focus:ring-blue-500/20 focus:border-blue-500'}

                        transition
                    `}
                    required={required}
                    {...props}
                />
            </div>

            {error && (
                <div className="flex items-start gap-1.5 mt-1.5 text-sm text-red-600 dark:text-red-400 font-medium">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{error}</span>
                </div>
            )}
        </div>
    );
};

export default FormInput;