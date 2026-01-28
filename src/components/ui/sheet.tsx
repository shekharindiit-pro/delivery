import React from "react";
import { createPortal } from "react-dom";

export type SheetSide = "right" | "left";

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

/**
 * Lightweight "shadcn-like" Sheet (no Radix dependency).
 * - Locks body scroll while open
 * - Closes on overlay click + Esc
 * - Renders in a portal to <body>
 */
export const Sheet: React.FC<SheetProps> = ({ open, onOpenChange, children }) => {
  React.useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("overflow-hidden");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("overflow-hidden");
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1300]">
      {children}
    </div>,
    document.body
  );
};

export interface SheetOverlayProps {
  onClick: () => void;
  className?: string;
}

export const SheetOverlay: React.FC<SheetOverlayProps> = ({
  onClick,
  className = "",
}) => {
  return (
    <button
      type="button"
      aria-label="Close"
      onClick={onClick}
      className={`absolute inset-0 bg-black/80 ${className}`}
    />
  );
};

export interface SheetContentProps {
  side?: SheetSide;
  children: React.ReactNode;
  className?: string;
}

export const SheetContent: React.FC<SheetContentProps> = ({
  side = "right",
  children,
  className = "",
}) => {
  const sideClasses =
    side === "right" ? "right-4 top-4 bottom-4" : "left-4 top-4 bottom-4";

  return (
    <div
      className={[
        "absolute bg-white rounded-[16px] shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)]",
        "w-[calc(100%-32px)] sm:w-[508px] overflow-hidden",
        sideClasses,
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
};


