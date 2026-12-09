"use client";

import React from "react";

type MotionStyle = React.CSSProperties & {
  y?: number | string;
  x?: number | string;
  scale?: number;
};

const motionProps = new Set([
  "initial", "animate", "exit", "variants", "whileInView", "whileHover",
  "whileTap", "whileFocus", "whileDrag", "whileMotionTemplate",
  "transition", "viewport", "layout", "layoutId", "inherit",
  "onUpdate", "onAnimationStart", "onAnimationComplete",
]);

const motionCache = new Map<string, React.ComponentType<any>>();

function toCssValue(value: unknown): React.CSSProperties {
  if (!value || typeof value !== "object") return {};
  const source = value as Record<string, unknown>;
  const style: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(source)) {
    if (key === "y") style.transform = `translateY(${typeof raw === "number" ? `${raw}px` : raw})`;
    else if (key === "x") style.transform = `translateX(${typeof raw === "number" ? `${raw}px` : raw})`;
    else if (key === "scale") style.transform = `scale(${raw})`;
    else if (key === "transition") continue;
    else style[key] = raw;
  }
  if (source.y !== undefined && source.scale !== undefined) {
    style.transform = `translateY(${typeof source.y === "number" ? `${source.y}px` : source.y}) scale(${source.scale})`;
  }
  return style as React.CSSProperties;
}

function resolveVariant(value: unknown, variants: unknown) {
  if (typeof value !== "string" || !variants || typeof variants !== "object") return value;
  return (variants as Record<string, unknown>)[value] ?? value;
}

export const motion = new Proxy({} as Record<string, React.ComponentType<any>>, {
  get(_target, tag: string) {
    if (!motionCache.has(tag)) {
      const Component = React.forwardRef<HTMLElement, Record<string, any>>((props, forwardedRef) => {
        const localRef = React.useRef<HTMLElement | null>(null);
        const [inView, setInView] = React.useState(false);
        const {
          initial, animate, variants, whileInView, whileHover, transition,
          viewport, style, ...rest
        } = props;

        React.useEffect(() => {
          const node = localRef.current;
          if (!node || !whileInView) return;
          if (!("IntersectionObserver" in window)) {
            setInView(true);
            return;
          }
          const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
              setInView(true);
              if (viewport?.once !== false) observer.disconnect();
            } else if (viewport?.once === false) setInView(false);
          }, { threshold: viewport?.amount ?? 0.12 });
          observer.observe(node);
          return () => observer.disconnect();
        }, [whileInView, viewport?.once, viewport?.amount]);

        const target = whileInView ? (inView ? whileInView : initial) : (animate ?? initial);
        const resolved = resolveVariant(target, variants);
        const visualStyle = toCssValue(resolved);
        const baseStyle = toCssValue(style);
        const mergedStyle = {
          ...visualStyle,
          ...baseStyle,
          transition: typeof transition === "object" && transition?.duration
            ? `all ${transition.duration}s ease`
            : "all .6s cubic-bezier(.22,1,.36,1)",
        } as React.CSSProperties;

        const cleanProps = Object.fromEntries(
          Object.entries(rest).filter(([key]) => !motionProps.has(key)),
        );
        return React.createElement(tag, {
          ...cleanProps,
          ref: (node: HTMLElement | null) => {
            localRef.current = node;
            if (typeof forwardedRef === "function") forwardedRef(node);
            else if (forwardedRef) (forwardedRef as React.MutableRefObject<HTMLElement | null>).current = node;
          },
          style: mergedStyle,
          onMouseEnter: whileHover ? (event: React.MouseEvent<HTMLElement>) => {
            const hoverStyle = toCssValue(whileHover);
            Object.assign(event.currentTarget.style, hoverStyle);
          } : rest.onMouseEnter,
          onMouseLeave: whileHover ? (event: React.MouseEvent<HTMLElement>) => {
            Object.assign(event.currentTarget.style, mergedStyle);
          } : rest.onMouseLeave,
        });
      });
      Component.displayName = `Motion(${tag})`;
      motionCache.set(tag, Component);
    }
    return motionCache.get(tag)!;
  },
});

export function AnimatePresence({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function useScroll(_options?: {
  target?: React.RefObject<Element | null>;
  offset?: string[];
}) {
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
