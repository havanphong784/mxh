import type { ReactNode } from "react";
import { Component } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="shell-failure" role="alert">
          <h1>Không hiển thị được trang này</h1>
          <p>Đã có lỗi bất ngờ xảy ra. Bạn có thể tải lại trang hoặc quay về Khám phá.</p>
          <button
            type="button"
            className="button button-primary"
            onClick={() => this.setState({ hasError: false })}
          >
            Thử lại
          </button>{" "}
          <a href="/explore" className="button">
            Khám phá bài viết
          </a>
        </section>
      );
    }
    return this.props.children;
  }
}
