import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import { ShieldAlert } from 'lucide-react';

const Unauthorized: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
            <div className="mb-6 p-6 bg-red-50 dark:bg-red-900/20 rounded-full">
                <ShieldAlert className="w-16 h-16 text-red-500 dark:text-red-400" />
            </div>
            
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
                Access Denied
            </h1>
            
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-md">
                You do not have the required permissions to view this page. Please contact your system administrator if you believe this is an error.
            </p>
            
            <div className="flex gap-4">
                <Button 
                    text="Go Back" 
                    onClick={() => navigate(-1)} 
                    className="bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 border-none"
                />
                <Button 
                    text="Return to Dashboard" 
                    onClick={() => navigate('/dashboard')} 
                />
            </div>
        </div>
    );
};

export default Unauthorized;
