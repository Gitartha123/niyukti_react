import React from 'react';
import { toast } from 'react-toastify';

interface ConfirmToastProps {
    message: string;
    onConfirm: () => void;
    closeToast?: () => void;
}

const ConfirmToastContent: React.FC<ConfirmToastProps> = ({ message, onConfirm, closeToast }) => (
    <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{message}</p>
        <div className="flex justify-end gap-2">
            <button 
                onClick={() => {
                    onConfirm();
                    if (closeToast) closeToast();
                }} 
                className="px-3 py-1.5 bg-red-600 text-white rounded text-xs font-medium hover:bg-red-700 transition-colors"
            >
                Confirm
            </button>
            <button 
                onClick={() => {
                    if (closeToast) closeToast();
                }} 
                className="px-3 py-1.5 bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200 rounded text-xs font-medium hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            >
                Cancel
            </button>
        </div>
    </div>
);

export const confirmAction = (message: string, onConfirm: () => void) => {
    toast.warn(
        <ConfirmToastContent message={message} onConfirm={onConfirm} />,
        {
            autoClose: false,
            closeOnClick: false,
            draggable: false,
            closeButton: false,
            icon: false,
        }
    );
};
