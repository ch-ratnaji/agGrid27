import React from "react";

interface ChevronProps extends React.SVGProps<SVGSVGElement> {
  direction?: "up" | "down" | "left" | "right";
  className?: string;
}

const Chevron: React.FC<ChevronProps> = ({ direction = "right", className, ...props }) => {
  // Map direction → rotation
  const rotationMap: Record<string, string> = {
    right: "rotate(0)",
    down: "rotate(90)",
    left: "rotate(180)",
    up: "rotate(-90)",
  };

  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: rotationMap[direction], transition: "transform 0.2s ease" }}
      {...props}
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
};

export default Chevron;
