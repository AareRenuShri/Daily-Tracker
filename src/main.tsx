import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

interface ErrorBoundaryState {
  error: Error | null;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Qwest runtime error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FFFDF8] text-[#514D60] p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#E7E3F3] bg-white p-6 shadow-sm space-y-3">
            <h1 className="text-lg font-bold">Qwest couldn&apos;t render</h1>
            <p className="text-sm text-[#767289]">
              {this.state.error.message || 'An unexpected error occurred.'}
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl bg-[#B9AEEB] text-white text-sm font-semibold"
              >
                Reload
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem('kanha_quest_data_v1');
                  window.location.reload();
                }}
                className="px-4 py-2 rounded-xl border border-[#E7E3F3] text-sm font-semibold"
              >
                Reset Local Data &amp; Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);
