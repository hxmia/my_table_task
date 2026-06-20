import { useRef, useCallback } from 'react';

interface ResizeHandleProps {
  direction: 'horizontal' | 'vertical';
  onResize: (delta: number) => void;
}

export const ResizeHandle = ({ direction, onResize }: ResizeHandleProps) => {
  const dragging = useRef(false);
  const startPos = useRef(0);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      dragging.current = true;
      startPos.current = direction === 'vertical' ? e.clientY : e.clientX;

      const onMove = (ev: MouseEvent) => {
        if (!dragging.current) return;
        const delta = direction === 'vertical'
          ? ev.clientY - startPos.current
          : ev.clientX - startPos.current;
        onResize(delta);
        startPos.current = direction === 'vertical' ? ev.clientY : ev.clientX;
      };

      const onUp = () => {
        dragging.current = false;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      document.body.style.cursor = direction === 'vertical' ? 'row-resize' : 'col-resize';
      document.body.style.userSelect = 'none';
    },
    [direction, onResize]
  );

  return (
    <div
      className={`resize-handle ${direction === 'vertical' ? 'w-full h-1.5 cursor-row-resize hover:bg-[#0050AA]' : 'h-full w-1.5 cursor-col-resize hover:bg-[#0050AA]'}`}
      onMouseDown={onMouseDown}
    />
  );
};
