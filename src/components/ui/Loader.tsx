import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

export const Loader = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCounter((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => setIsVisible(false), 300);
          return 100;
        }
        return prev + 1;
      });
    }, 10);

    return () => clearInterval(timer);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1], delay: 0.1 }
          }}
          className="fixed inset-0 z-[100] bg-charcoal flex flex-col items-center justify-center overflow-hidden"
        >
          <div className="absolute inset-0 opacity-[0.04] pointer-events-none mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

          <div className="relative w-full max-w-7xl px-6 md:px-12 lg:px-20 flex flex-col items-center">
            <div className="overflow-hidden mb-6">
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-baseline gap-2"
              >
                <span className="font-serif text-[12vw] md:text-[8vw] text-cream tracking-tight">your</span>
                <span className="font-serif text-[28vw] md:text-[20vw] text-denim-light italic tracking-tight px-4">20</span>
                <span className="font-serif text-[12vw] md:text-[8vw] text-cream tracking-tight">s</span>
              </motion.div>
            </div>

            <div className="w-full max-w-[400px] mt-16 px-4">
              <div className="flex justify-between items-baseline mb-3">
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-cream/30 text-[11px] uppercase tracking-[0.4em] font-medium"
                >
                  Building in silence
                </motion.span>
                <motion.span
                  className="font-serif text-cream text-3xl md:text-4xl tabular-nums italic"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {counter}
                </motion.span>
              </div>

              <div className="h-[1px] w-full bg-cream/10 relative overflow-hidden">
                <motion.div
                  className="absolute inset-y-0 left-0 bg-denim-light shadow-[0_0_15px_rgba(147,197,253,0.5)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${counter}%` }}
                  transition={{ duration: 0.1, ease: "linear" }}
                />
              </div>
            </div>

            <div className="absolute bottom-12 left-0 right-0 flex flex-col items-center gap-4">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.8 }}
                className="w-12 h-px bg-cream/20"
              />
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.8 }}
                className="text-cream/20 text-[8px] uppercase tracking-[0.5em] text-center"
              >
                Premium Editorial Collection ©2026
              </motion.p>
            </div>
          </div>

          <motion.div
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 0 }}
            exit={{ scaleY: 1 }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-0 bg-cream z-[-1] origin-bottom"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};