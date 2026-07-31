import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;
export function useGsap() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }
    setReady(true);
  }, []);
  return ready;
}

/** GSAP count-up that fires when the element scrolls into view. */
export function useCountUp(target: number, options: { decimals?: number; duration?: number } = {}) {
  const ref = useRef<HTMLSpanElement>(null);
  const ready = useGsap();

  useEffect(() => {
    const el = ref.current;
    if (!el || !ready) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = target.toLocaleString("en-BD", {
        maximumFractionDigits: options.decimals ?? 0,
      });
      return;
    }

    const counter = { value: 0 };
    const tween = gsap.to(counter, {
      value: target,
      duration: options.duration ?? 2,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => {
        el.textContent = counter.value.toLocaleString("en-BD", {
          maximumFractionDigits: options.decimals ?? 0,
        });
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [target, options.decimals, options.duration, ready]);

  return ref;
}
