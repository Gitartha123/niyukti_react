import React, { useState } from "react";
import { Info } from "lucide-react";
import { PASSWORD_POLICY } from "../../utils/passwordPolicy";

const PasswordPolicyTooltip: React.FC = () => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div className="relative flex items-center ml-2">
            <div 
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="text-blue-500 cursor-help"
            >
                <Info size={16} />
            </div>

            {isHovered && (
                <div className="absolute left-6 top-1/2 -translate-y-1/2 w-64 p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl rounded-lg z-50 text-xs text-slate-700 dark:text-slate-300">
                    <p className="font-semibold mb-2 border-b border-slate-100 dark:border-slate-700 pb-1">Password Policy:</p>
                    <ul className="list-disc pl-4 space-y-1">
                        <li>Minimum {PASSWORD_POLICY.minLength} characters long</li>
                        <li>At least one uppercase letter (A-Z)</li>
                        <li>At least one lowercase letter (a-z)</li>
                        <li>At least one number (0-9)</li>
                        <li>At least one special character (@, $, !, %, *, ?, &)</li>
                    </ul>
                </div>
            )}
        </div>
    );
};

export default PasswordPolicyTooltip;
