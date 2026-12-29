import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ImageLightboxProps {
  src: string;
  alt: string;
  subtitle?: string;
  onClose: () => void;
}

export function ImageLightbox({ src, alt, subtitle, onClose }: ImageLightboxProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-w-2xl w-full overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 rounded-full bg-slate-900/70 p-2 text-white transition hover:bg-slate-900"
          aria-label="Close lightbox"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="bg-slate-100 dark:bg-slate-950">
          <img src={src} alt={alt} className="mx-auto max-h-[70vh] w-full object-contain p-4" />
        </div>
        <div className="px-5 py-4">
          <h3 className="font-semibold text-slate-900 dark:text-white">{alt}</h3>
          {subtitle && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
}
