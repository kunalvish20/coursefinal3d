'use client';

import { useEffect, useState, type RefObject } from 'react';

export function useStickyEnrollment(rootRef: RefObject<HTMLElement | null>, heroButtonSelector: string) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => {
      const button = rootRef.current?.querySelector(heroButtonSelector);
      setVisible(Boolean(button && button.getBoundingClientRect().bottom < 0));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [rootRef, heroButtonSelector]);
  return visible;
}
