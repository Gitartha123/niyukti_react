import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import Button from '../Button/Button';

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // You can also log the error to an error reporting service here
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    // Attempt to recover by resetting the state
    this.setState({ hasError: false, error: null });
    // Or hard refresh the page
    window.location.href = '/dashboard';
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default fallback UI
      return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
            <div className="mb-6 p-6 bg-red-50 dark:bg-red-900/20 rounded-full">
                <ShieldAlert className="w-16 h-16 text-red-500 dark:text-red-400" />
            </div>
            
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
                Oops, something went wrong!
            </h1>
            
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-md">
                We encountered an unexpected error while trying to render this page.
            </p>
            
            {import.meta.env.MODE !== 'production' && this.state.error && (
                <div className="mb-8 p-4 bg-slate-100 dark:bg-slate-800 rounded text-left overflow-auto max-w-2xl max-h-48 text-sm font-mono text-red-600 dark:text-red-400">
                    <p className="font-bold mb-2">Developer Error Details (Hidden in Production):</p>
                    {this.state.error.toString()}
                </div>
            )}
            
            <div className="flex gap-4">
                <Button 
                    text="Return to Dashboard" 
                    onClick={this.handleReset} 
                />
            </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
