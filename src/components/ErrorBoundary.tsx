import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // You can log the error to an error reporting service
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return (
        <div className="min-h-screen flex items-center justify-center bg-red-50 p-4">
          <div className="max-w-2xl w-full bg-white shadow-lg rounded-lg p-6">
            <h1 className="text-2xl font-bold text-red-600 mb-4">
              🚨 Something went wrong
            </h1>

            {this.state.error && (
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-800 mb-2">Error:</h2>
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  <pre className="whitespace-pre-wrap text-sm">
                    {this.state.error.toString()}
                  </pre>
                </div>
              </div>
            )}

            {this.state.errorInfo && (
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-800 mb-2">Component Stack:</h2>
                <div className="bg-gray-100 border border-gray-300 text-gray-700 px-4 py-3 rounded">
                  <pre className="whitespace-pre-wrap text-xs font-mono max-h-60 overflow-auto">
                    {this.state.errorInfo.componentStack}
                  </pre>
                </div>
              </div>
            )}

            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Reload Page
            </button>

            {/* Development mode info */}
            {import.meta.env.DEV && (
              <div className="mt-4 p-4 bg-yellow-100 border border-yellow-400 rounded">
                <p className="text-yellow-800 text-sm">
                  <strong>Development Mode:</strong> This error boundary is helping you debug.
                  In production, users would see a more user-friendly error page.
                </p>
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;