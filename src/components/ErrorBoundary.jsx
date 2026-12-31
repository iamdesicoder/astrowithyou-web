import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error) {
    // Keep console diagnostic for developers without crashing the entire app
    console.error('AstroWithYou ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[240px] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl glass-card p-6 border border-rose-500/40 text-center space-y-3">
            <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">Recovered from Display Glitch</h2>
            <p className="text-xs text-slate-300">{this.state.message}</p>
            <div className="flex justify-center gap-2 pt-2">
              <button
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
              >
                Try Again
              </button>
              <button
                onClick={() => {
                  try { localStorage.removeItem('astrowithyou_web_v13_state'); } catch {}
                  window.location.reload();
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 text-rose-300 font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Local State
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
