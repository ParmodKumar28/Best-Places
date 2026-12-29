import { useEffect, useRef } from "react";

let observer;

const getObserver = () => {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.classList.add("in");
        observer.unobserve(target);
      }
    },
    { threshold: 0.15 },
  );
  return observer;
};

// Adds the class "in" once the element scrolls into view
export const useReveal = () => {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    getObserver().observe(element);
    return () => getObserver().unobserve(element);
  }, []);
  return ref;
};
