import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidth?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-lg',
}: ModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      document.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#17191D]/45 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className={`relative z-10 w-full ${maxWidth} rounded-[22px] border border-[#E8E9E8] bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#151922] max-h-[90vh] overflow-y-auto animate-page-in`}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EFEFEF] dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-[#17191D] dark:text-white">{title}</h3>
            {description && (
              <p className="mt-1 text-xs sm:text-sm text-[#777D85] dark:text-slate-400">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#777D85] hover:bg-[#F1F2F1] hover:text-[#17191D] dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
}
