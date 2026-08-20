import type { FormSelectProps } from "../../types/forminputSelect";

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
    return (
        <div className="space-y-2">

            {label && (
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

                <select
                    id={name}
                    name={name}
                    value={value}
                    onChange={onChange}
                    className={`
                        w-full rounded-lg

                        border border-slate-300
                        dark:border-slate-700

                        bg-white dark:bg-slate-800

                        p-3

                        ${
                            Icon
                                ? "pl-10"
                                : ""
                        }

                        text-slate-900
                        dark:text-white

                        focus:outline-none
                        focus:ring-2
                        focus:ring-blue-500

                        transition
                    `}
                    required={required}
                    {...props}
                >
                    {children}
                </select>

            </div>

            {error && (
                <p className="text-sm text-red-500">
                    {error}
                </p>
            )}

        </div>
    );
};

export default FormSelect;