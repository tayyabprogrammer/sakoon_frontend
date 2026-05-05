import { useState, useEffect, useRef } from 'react';

export function useTypewriter(text, { speed = 16, enabled = true, onDone } = {}) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  const indexRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!enabled || !text) {
      setDisplayed(text || '');
      setDone(true);
      return;
    }
    setDisplayed('');
    setDone(false);
    indexRef.current = 0;

    const type = () => {
      if (indexRef.current < text.length) {
        const char = text[indexRef.current];
        setDisplayed(prev => prev + char);
        indexRef.current++;
        const isPause = ['.', '!', '?', '\n'].includes(char);
        const isComma = char === ',';
        const delay = isPause ? speed * 8 : isComma ? speed * 4 : speed;
        timerRef.current = setTimeout(type, delay);
      } else {
        setDone(true);
        onDone?.();
      }
    };

    timerRef.current = setTimeout(type, 60);
    return () => clearTimeout(timerRef.current);
  }, [text, enabled]);

  return { displayed, done };
}