import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({ isOpen, onClose, title, children, footer }: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6"
      onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md border-2 border-trail-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}>
        <div className="h-1 bg-gradient-to-r from-copper-600 via-copper-400 to-copper-600" />
        <div className="flex items-center justify-between px-6 pt-5">
          <h2 id="modal-title" className="font-display text-lg font-bold text-trail-900 tracking-wide uppercase">
            {title}
          </h2>
          <button className="text-trail-400 hover:text-trail-700 text-2xl leading-none transition-colors"
            onClick={onClose} aria-label="Fechar">×</button>
        </div>
        <div className="px-6 py-4 text-sm text-trail-600">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2 px-6 pb-5 pt-3 border-t-2 border-trail-100">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
