function FloatingPanel({ open, title, subtitle, accentClass, onClose, children }) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 px-4 py-6 backdrop-blur-md">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-3xl animate-[panelIn_220ms_ease-out] overflow-hidden rounded-3xl border border-primary/10 bg-white shadow-2xl">
        <div className={`border-b border-primary/10 px-8 py-6 ${accentClass} text-secondary`}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-70">{subtitle}</p>
              <h3 className="mt-1 text-2xl font-black tracking-tight">{title}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-secondary/20 bg-secondary/10 px-5 py-2 text-xs font-bold uppercase tracking-wider text-secondary transition hover:bg-secondary/20 active:scale-95"
            >
              Close
            </button>
          </div>
        </div>
        <div className="max-h-[80vh] overflow-y-auto p-8">{children}</div>
      </div>
    </div>
  );
}

export default FloatingPanel;
