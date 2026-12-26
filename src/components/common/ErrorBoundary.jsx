import { Component } from "react";
import { reportErrorBoundary } from "../../lib/errorReporter.js";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Nushopa page render failed:", error, info?.componentStack);
    reportErrorBoundary(error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback !== undefined) return this.props.fallback;

    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#f4f4f4] px-5 text-center">
        <h1 className="text-2xl font-semibold text-mainGreen">
          This page could not load
        </h1>
        <p className="mt-2 max-w-md text-gray-600">
          Please try again. Your account and cart are still safe.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 rounded-lg bg-mainGreen px-5 py-3 font-semibold text-white"
        >
          Reload page
        </button>
      </main>
    );
  }
}
