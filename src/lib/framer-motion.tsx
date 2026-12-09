"use client";

import React from "react";

/**
 * Lightweight local compatibility layer for the template previews.
 * It keeps the templates functional without requiring Framer Motion
 * to be installed in the public marketing-site build.
 */
const motionProps = new Set([
  "initial", "animate", "exit", "variants", "whileInView", "whileHover",
  "whileTap", "whileFocus", "whileDrag", "whileMotionTemplate",
  "transition", "viewport", "layout", "layoutId", "inherit",
  "onUpdate", "onAnimationStart", "onAnimationComplete",
]);

const motionCache = new Map<string, React.ComponentType<any>>();

export const motion = new Proxy({} as Record<string, React.ComponentType<any>>, {
  get(_target, tag: string) {
    if (!motionCache.has(tag)) {
      const Component = React.forwardRef<HTMLElement, Record<string, unknown>>(
        (props, ref) => {
          const cleanProps = Object.fromEntries(
            Object.entries(props).filter(([key]) => !motionProps.has(key)),
          );
          return React.createElement(tag, { ...cleanProps, ref });
        },
      );
      Component.displayName = `Motion(${tag})`;
      motionCache.set(tag, Component);
    }
    return motionCache.get(tag)!;
  },
});

export function AnimatePresence({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function useScroll() {
  return { scrollYProgress: 0, scrollY: 0, scrollXProgress: 0, scrollX: 0 };
}

export function useTransform(
  _value: unknown,
  _inputOrOutput: unknown,
  output?: unknown,
) {
  if (Array.isArray(output)) return output[0] ?? 0;
  if (output !== undefined) return output;
  if (Array.isArray(_inputOrOutput)) return _inputOrOutput[0] ?? 0;
  return 0;
}
