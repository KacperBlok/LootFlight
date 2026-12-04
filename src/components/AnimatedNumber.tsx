"use client";

import { useEffect, useState } from "react";
import { useReducedMotion, useSpring } from "framer-motion";

interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  className?: string;
}

export function AnimatedNumber({
  value,
  suffix = "",
  className,
}: AnimatedNumberProps) {
  const prefersReduced = useReducedMotion();
  const spring = useSpring(value, { stiffness: 180, damping: 24, mass: 0.8 });
  const [display, setDisplay] = useState(Math.round(value));

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(Math.round(value));
      return;
    }
    spring.set(value);
    const unsub = spring.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
    return () => unsub();
  }, [value, prefersReduced, spring]);

  return (
    <span className={className}>
      {display.toLocaleString("pl-PL")}
      {suffix}
    </span>
  );
}
