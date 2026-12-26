import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  message?: string;
}

interface State {
  failed: boolean;
}

// Catches a failed globe chunk download or renderer startup. The country list
// in App.tsx stays usable because only the globe subtree sits inside.
export default class GlobeErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Map view failed to render", error);
  }

  render() {
    if (this.state.failed) {
      return (
        <p role="alert" className="stage-status">
          {this.props.message ??
            "The 3D globe could not start on this device. The country list above has the same data."}
        </p>
      );
    }
    return this.props.children;
  }
}
