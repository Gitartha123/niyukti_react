import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    text?: string;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | string;
}

const Button: React.FC<ButtonProps> = ({ text, children, className = '', variant = 'primary', ...props }) => {
    let variantStyles = 'bg-blue-900 dark:bg-blue-700 text-white hover:bg-blue-800 dark:hover:bg-blue-600';

    if (variant === 'outline') {
        variantStyles = 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 bg-transparent';
    } else if (variant === 'secondary') {
        variantStyles = 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-300 dark:hover:bg-slate-600';
    } else if (variant === 'ghost') {
        variantStyles = 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 bg-transparent';
    } else if (variant === 'danger') {
        variantStyles = 'bg-rose-600 text-white hover:bg-rose-700';
    }

    return (
        <button
            className={`rounded-xl px-4 py-3 font-medium transition-colors shadow-sm ${variantStyles} ${className}`}
            {...props}
        >
             {text || children}
        </button>
    )
}

export default Button;
