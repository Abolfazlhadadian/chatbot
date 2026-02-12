/**
 * @fileoverview Error Boundary Component
 * @author Electro Kavir Development Team
 */

import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Error Boundary Component
 * Catches JavaScript errors in child components
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-app-bg flex items-center justify-center p-4" dir="rtl">
          <div className="max-w-2xl w-full bg-dark-gray rounded-lg p-8 border border-red-500">
            <h1 className="text-2xl font-bold text-red-500 mb-4">
              ⚠️ خطایی رخ داده است
            </h1>
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-white mb-2">پیام خطا:</h2>
                <pre className="bg-black/50 text-red-400 p-4 rounded overflow-auto text-sm">
                  {this.state.error?.toString()}
                </pre>
              </div>
              {this.state.errorInfo && (
                <div>
                  <h2 className="text-lg font-semibold text-white mb-2">جزئیات:</h2>
                  <pre className="bg-black/50 text-gray-400 p-4 rounded overflow-auto text-sm max-h-64">
                    {this.state.errorInfo.componentStack}
                  </pre>
                </div>
              )}
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                بارگذاری مجدد صفحه
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}