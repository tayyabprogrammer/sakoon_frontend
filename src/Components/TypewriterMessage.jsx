import React from 'react';
import { motion } from 'framer-motion';
import { useTypewriter } from '../hooks/useTypewriter';

function formatText(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');
}

export default function TypewriterMessage({ content, isLatest, isCrisis }) {
  const { displayed, done } = useTypewriter(content, { speed: 16, enabled: isLatest });
  const text = isLatest ? displayed : content;

  return (
    <span>
      <span dangerouslySetInnerHTML={{ __html: formatText(text) }} className="whitespace-pre-wrap leading-relaxed" />
      {isLatest && !done && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ repeat: Infinity, duration: 0.5 }}
          className="inline-block w-0.5 h-4 ml-0.5 rounded-full align-middle"
          style={{ background: isCrisis ? '#fca5a5' : '#5eead4' }}
        />
      )}
    </span>
  );
}