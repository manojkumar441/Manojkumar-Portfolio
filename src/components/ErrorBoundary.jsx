import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-white dark:bg-[#0b0d0e] text-[#111315] dark:text-[#f3f5f7]">
          <div className="max-w-md w-full border border-[#e4e7e2] dark:border-[#24292e] rounded-xl p-8 bg-[#f7f8f7] dark:bg-[#131618]">
            <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#6e7580] mb-2">
              Application Recovery
            </p>
            <h1 className="font-display text-2xl font-bold mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#4b525c] dark:text-[#b2bac4] mb-6 break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="portfolio-btn-primary w-full"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
