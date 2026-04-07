import { forwardRef, useEffect } from 'react';

const RenderCanvas = forwardRef(({ words, isRecording }, ref) => {
  useEffect(() => {
    if (ref.current) {
      const canvas = ref.current;
      
      // Set canvas size to match display size for crisp rendering
      const resizeCanvas = () => {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
      };
      
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
      
      return () => {
        window.removeEventListener('resize', resizeCanvas);
      };
    }
  }, [ref]);

  return (
    <canvas
      ref={ref}
      className="render-canvas"
      style={{
        width: '100%',
        height: '100%',
        display: 'block'
      }}
    />
  );
});

export default RenderCanvas;
