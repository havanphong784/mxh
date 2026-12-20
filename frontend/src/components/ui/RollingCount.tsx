import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { ROLL_TRANSITION } from "../../lib/motion";

const ROLL_VARIANTS = {
  enter: (dir: number) => ({ y: dir > 0 ? "70%" : "-70%", opacity: 0 }),
  center: { y: "0%", opacity: 1 },
  exit: (dir: number) => ({ y: dir > 0 ? "-70%" : "70%", opacity: 0 }),
};

export function RollingCount({
  value,
  format = String,
  className,
}: {
  value: number;
  format?: (value: number) => string;
  className?: string;
}) {
  const [track, setTrack] = useState({ value, direction: 1 });
  let direction = track.direction;
  if (track.value !== value) {
    direction = value >= track.value ? 1 : -1;
    setTrack({ value, direction });
  }

  const label = format(value);

  return (
    <span className={className ? `fx-roll ${className}` : "fx-roll"}>
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <m.span
          key={label}
          className="fx-roll-digit"
          custom={direction}
          variants={ROLL_VARIANTS}
          initial="enter"
          animate="center"
          exit="exit"
          transition={ROLL_TRANSITION}
        >
          {label}
        </m.span>
      </AnimatePresence>
    </span>
  );
}
