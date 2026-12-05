export function Navbar({
  activeView,
  onSwitchView,
  onScrollToHowItWorks,
  onOpenUploadModal,
  documentCount,
  backendStatus,
  onRetryHealth,
}) {
  const navBtnBase =
    "px-5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5";
  const navBtnActive = `${navBtnBase} bg-plum text-cream shadow-sm`;
  const navBtnInactive = `${navBtnBase} text-plum-muted hover:text-plum`;

  return (
    <header className="sticky top-0 z-40 bg-cream/90 backdrop-blur-md border-b border-[#ebdcca]/70 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 h-20 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          type="button"
          className="flex items-center gap-3.5 group shrink-0 text-left"
          onClick={() => onSwitchView("landing")}
        >
          <div className="w-10 h-10 rounded-xl bg-plum flex items-center justify-center text-cream font-serif text-xl font-bold shadow-sm transition-transform group-hover:scale-105 relative overflow-hidden">
            <span>
              D<span className="text-coral">M</span>
            </span>
            <div className="absolute -right-1 -bottom-1 w-3 h-3 bg-mustard rounded-full" />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-2xl font-bold tracking-tight text-plum flex items-center">
              Doc<span className="text-coral">Mind</span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-sage ml-1.5" />
            </span>
            <span className="text-[10px] uppercase font-semibold tracking-widest text-plum-muted -mt-1">
              RAG Document AI
            </span>
          </div>
        </button>

        {/* Center Links / Views Switcher */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center space-x-1 lg:space-x-2 bg-cream-200/60 p-1.5 rounded-full border border-[#e5d5c0]/60"
        >
          <button
            type="button"
            className={activeView === "landing" ? navBtnActive : navBtnInactive}
            onClick={() => onSwitchView("landing")}
          >
            Overview
          </button>
          <button
            type="button"
            className={activeView === "chat" ? navBtnActive : navBtnInactive}
            onClick={() => onSwitchView("chat")}
          >
            <span>Interactive Chat</span>
            <span className="px-1.5 py-0.5 rounded-full bg-coral/20 text-coral text-[9px] font-bold">
              RAG
            </span>
          </button>
          <button
            type="button"
            className={activeView === "library" ? navBtnActive : navBtnInactive}
            onClick={() => onSwitchView("library")}
          >
            <span>Documents</span>
            <span className="min-w-[1rem] h-4 px-1 rounded-full bg-plum/10 text-plum-muted text-[10px] inline-flex items-center justify-center font-bold">
              {documentCount}
            </span>
          </button>
          <button
            type="button"
            className={navBtnInactive}
            onClick={onScrollToHowItWorks}
          >
            How It Works
          </button>
        </nav>

        {/* Right Action CTAs */}
        <div className="flex items-center gap-3 shrink-0">
          {backendStatus === "connected" && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-sage-dark bg-sage-light border border-sage/25 px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-sage" />
              API Ready
            </span>
          )}
          {backendStatus === "checking" && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-plum-muted bg-cream-200/80 border border-[#e5d5c0] px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-mustard-dark animate-pulse" />
              Connecting...
            </span>
          )}
          {backendStatus === "unreachable" && (
            <button
              type="button"
              onClick={onRetryHealth}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-editorialError-onContainer bg-editorialError-container border border-editorialError/30 px-3 py-1.5 rounded-full hover:opacity-90 transition-opacity"
              title="Backend unreachable — click to retry"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-editorialError" />
              API Offline (Retry)
            </button>
          )}

          <button
            type="button"
            className="inline-flex items-center gap-2 bg-coral hover:bg-coral-hover text-white text-xs lg:text-sm font-semibold px-4 sm:px-5 py-2.5 rounded-full shadow-coral-glow transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            onClick={onOpenUploadModal}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 4v16m8-8H4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
              />
            </svg>
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden border-t border-[#ebdcca]/60 px-4 py-2 flex items-center justify-center gap-1 bg-cream/95">
        <button
          type="button"
          className={activeView === "landing" ? navBtnActive : navBtnInactive}
          onClick={() => onSwitchView("landing")}
        >
          Overview
        </button>
        <button
          type="button"
          className={activeView === "chat" ? navBtnActive : navBtnInactive}
          onClick={() => onSwitchView("chat")}
        >
          Chat
        </button>
        <button
          type="button"
          className={activeView === "library" ? navBtnActive : navBtnInactive}
          onClick={() => onSwitchView("library")}
        >
          <span>Docs</span>
          <span className="min-w-[1rem] h-4 px-1 rounded-full bg-plum/10 text-plum-muted text-[10px] inline-flex items-center justify-center font-bold">
            {documentCount}
          </span>
        </button>
      </div>
    </header>
  );
}
