import * as React from "react";

function Steps({ children }: { children?: React.ReactNode }) {
  return <ol data-slot="steps">{children}</ol>;
}

function Step({ children }: { children?: React.ReactNode }) {
  return <li data-slot="step">{children}</li>;
}

export { Step, Steps };
