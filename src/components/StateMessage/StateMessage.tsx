import type { ReactNode } from "react";
import { WarningIcon } from "../../icons";

interface Props {
  variant: "loading" | "error" | "empty";
  icon?: ReactNode;
  children: ReactNode;
}

export default function StateMessage({ variant, icon, children }: Props) {
  return (
    <div className="state-msg">
      {variant === "loading" && <div className="spinner spinner--lg" />}
      {variant === "error" && (
        <span className="state-msg__icon">
          <WarningIcon />
        </span>
      )}
      {variant === "empty" && icon && (
        <span className="state-msg__icon">{icon}</span>
      )}
      {children}
    </div>
  );
}
