import React, { Component } from "react";

function reportError(error, errorInfo) {
  if (process.env.NODE_ENV !== "production") {
    console.error("[ErrorBoundary] Caught error:", error, errorInfo);
    return;
  }

  // Production: send only safe, non-sensitive fields — no stack traces or file paths
  try {
    const payload = JSON.stringify({
      message: error?.message?.slice(0, 200) ?? "Unknown error",
      url: window.location.pathname,
      timestamp: new Date().toISOString(),
    });
    navigator.sendBeacon(
      "/api/errors",
      new Blob([payload], { type: "application/json" }),
    );
  } catch {
    // Silently ignore — never throw from error reporter
  }
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, resetKey: 0 };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    reportError(error, errorInfo);
  }

  handleReset() {
    this.setState((prev) => ({
      hasError: false,
      error: null,
      resetKey: prev.resetKey + 1,
    }));
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-4">
              Something went wrong
            </h1>
            <p className="text-gray-600 mb-2">
              We apologize for the inconvenience.
            </p>
            {process.env.NODE_ENV !== "production" && this.state.error && (
              <pre className="text-left text-xs bg-gray-100 rounded p-3 mb-4 overflow-auto max-h-40 text-red-700">
                {this.state.error.message}
              </pre>
            )}
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={this.handleReset}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-300 transition"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <React.Fragment key={this.state.resetKey}>
        {this.props.children}
      </React.Fragment>
    );
  }
}

export default ErrorBoundary;
