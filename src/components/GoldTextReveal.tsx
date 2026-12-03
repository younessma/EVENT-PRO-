import { motion, useReducedMotion } from 'motion/react';

interface GoldTextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  staggerSec?: number;
  active?: boolean;
  triggerOnView?: boolean;
}

export function GoldTextReveal({
  text,
  as = 'h2',
  className = '',
  staggerSec = 0.055,
  active = true,
  triggerOnView = true,
}: GoldTextRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.trim().split(/\s+/);
  const Tag = as;

  if (prefersReducedMotion) {
    return (
      <Tag
        className={`bg-gradient-to-r from-[#F5F2EB] via-[#F2D77F] to-[#D4AF37] bg-clip-text text-transparent ${className}`}
      >
        {text}
      </Tag>
    );
  }

  return (
    <Tag key={text} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em] me-[0.26em] last:me-0"
        >
          <motion.span
            initial={{ opacity: 0, y: '105%' }}
            animate={
              triggerOnView
                ? undefined
                : active
                  ? { opacity: 1, y: '0%' }
                  : { opacity: 0, y: '105%' }
            }
            whileInView={triggerOnView && active ? { opacity: 1, y: '0%' } : undefined}
            viewport={triggerOnView ? { once: true, amount: 0.2 } : undefined}
            transition={{
              duration: 0.62,
              delay: Math.min(idx * staggerSec, 0.55),
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-block bg-gradient-to-r from-[#F5F2EB] via-[#F2D77F] to-[#D4AF37] bg-clip-text text-transparent"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
