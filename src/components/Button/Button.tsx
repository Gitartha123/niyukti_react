import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    text?: string;
}

const Button: React.FC<ButtonProps> = ({ text, children, className = '', ...props }) => {
    return (
        <button
            className={`rounded-xl bg-blue-900 dark:bg-blue-700 px-4 py-3 font-medium text-white hover:bg-blue-800 dark:hover:bg-blue-600 transition-colors shadow-sm ${className}`}
            {...props}
        >
             {text || children}
        </button>
    )
}

export default Button
