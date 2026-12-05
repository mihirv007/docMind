import { useState } from "react";

const HERO_ILLUSTRATION_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDrA8uQDmbMs7ElTprERW1Mouw2DcCndpI4yf8Ayu5u0bWGBGQtevRRL7rl5Dvvu3PEJPjYSEnrFYSMwM4jFfRt43YCpqcHvA5w2gP98jDLH_8HUfH_QSkeHLd-Qc6NU6YQi77OoICmSWxz2YaTgewBSOUcpdUncOjJy0lWbtA_PvzSkCriRKDUe3fEnbzVUcrKc4TbsMIwXsjgyOLxrXEk_qBiVH5VKPxJRMh6P4-YcQbJEHnVDj5h";

export function LandingView({ onOpenUploadModal, onOpenChat }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="flex-1" id="view-landing">
      {/* HERO SECTION: CENTERED EDITORIAL SHOWCASE STACK */}
      <section className="relative pt-12 pb-20 lg:pt-16 lg:pb-28 overflow-hidden border-b border-[#ebdcca]/50">
        {/* Whimsical Organic Background Accents */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-96 h-96 bg-mustard/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-80 h-80 bg-coral/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-sage/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto px-6 lg:px-12 relative z-10 flex flex-col items-center text-center">
          {/* Centered Eyebrow Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-cream-200/80 border border-[#e1d0bb] text-plum text-xs font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-coral animate-ping" />
            <span className="w-2 h-2 rounded-full bg-coral -ml-4" />
            <span className="tracking-wide">
              Powered by Gemini &amp; ChromaDB RAG
            </span>
            <span className="text-mustard-dark">✦</span>
          </div>

          {/* Centered Monumental Editorial Hero Title */}
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] tracking-tight text-plum max-w-4xl mx-auto">
            Chat With Your{" "}
            <span className="italic font-normal text-coral">Documents.</span>
          </h1>

          {/* Centered Supporting Paragraph */}
          <p className="text-base sm:text-lg text-plum-muted font-normal leading-relaxed max-w-2xl mx-auto mt-6">
            Upload your files, let AI understand their context through semantic
            chunking, and get accurate, verifiable answers grounded directly in
            your text.
          </p>

          {/* Centered Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
            <button
              type="button"
              className="inline-flex items-center gap-2.5 bg-coral hover:bg-coral-hover text-white text-base font-semibold px-8 py-3.5 rounded-full shadow-coral-glow transition-all transform hover:-translate-y-0.5"
              onClick={onOpenUploadModal}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.2"
                />
              </svg>
              <span>Upload Document</span>
            </button>
            <a
              className="inline-flex items-center gap-2.5 bg-cream-200/90 hover:bg-cream-300/80 text-plum border border-[#dfceb9] text-base font-semibold px-7 py-3.5 rounded-full transition-all"
              href="#how-it-works"
            >
              <svg
                className="w-4 h-4 text-mustard-dark"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  clipRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                  fillRule="evenodd"
                />
              </svg>
              <span>See How It Works</span>
            </a>
          </div>

          {/* Centered Format Support & Trust pill */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-plum-muted border-t border-[#ebdcca]/70 pt-5 w-full max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="font-bold text-plum">Supported formats:</span>
              <div className="flex gap-1.5 font-semibold font-mono">
                <span className="px-2 py-0.5 rounded bg-coral/10 text-coral border border-coral/20">
                  PDF
                </span>
                <span className="px-2 py-0.5 rounded bg-mustard/20 text-plum border border-mustard/30">
                  DOCX
                </span>
                <span className="px-2 py-0.5 rounded bg-sage/15 text-sage-dark border border-sage/30">
                  TXT
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-sage" />
              <span>Direct page citation &amp; transparency</span>
            </div>
          </div>

          {/* PROMINENT CENTERED SHOWCASE FOLIO */}
          <div className="w-full max-w-4xl mt-12 relative">
            <div className="relative w-full rounded-3xl overflow-visible shadow-warm-lg bg-cream-100 border border-[#e6d6c2] p-4 sm:p-7">
              {/* Main Artwork Frame */}
              <div className="relative rounded-2xl overflow-hidden aspect-[16/10] sm:aspect-[16/9] bg-[#f7f0e4] border border-[#ebdcca] flex items-center justify-center">
                {!imgFailed ? (
                  <img
                    alt="DocMind Knowledge Exploration Illustration"
                    className="w-full h-full object-cover object-center transform transition-transform duration-700 hover:scale-105"
                    src={HERO_ILLUSTRATION_URL}
                    onError={() => setImgFailed(true)}
                  />
                ) : (
                  <div className="p-8 text-center space-y-2">
                    <p className="font-serif text-2xl font-bold text-plum">
                      DocMind Editorial Workspace
                    </p>
                    <p className="text-sm text-plum-muted">
                      Semantic chunking, Gemini embeddings, and grounded
                      document retrieval.
                    </p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-plum/20 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Overlapping Floating RAG Vector Node Badge */}
              <div className="absolute -top-4 right-4 sm:right-10 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-[#e6d6c2] shadow-warm-md flex items-center gap-3 animate-float z-20 text-left">
                <div className="w-8 h-8 rounded-xl bg-sage/15 flex items-center justify-center text-sage shrink-0">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-plum">
                    ChromaDB Vector Index
                  </p>
                  <p className="text-[9px] text-plum-muted">
                    gemini-embedding-001 • Persistent RAG
                  </p>
                </div>
              </div>

              {/* Overlapping Floating Verified Citation Snippet */}
              <div className="absolute -bottom-5 left-4 sm:left-10 max-w-sm bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-[#e6d6c2] shadow-warm-md animate-float-delayed z-20 text-left">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-coral flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                    Verified Citation
                  </span>
                  <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-cream-200 text-plum-muted">
                    Grounded Retrieval
                  </span>
                </div>
                <p className="text-xs text-plum font-serif italic">
                  “Answers are synthesized strictly from retrieved chunks with
                  source metadata.”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONNECTED STEPPER / PROCESS PIPELINE SECTION */}
      <section className="py-24 bg-cream-200/40 relative" id="how-it-works">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs uppercase font-bold tracking-widest text-coral">
              Retrieval-Augmented Architecture
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-plum">
              How DocMind Understands Your Files
            </h2>
            <p className="text-plum-muted text-base">
              A transparent, private pipeline designed for high-precision
              retrieval without hallucination.
            </p>
          </div>

          {/* CONNECTED HORIZONTAL PIPELINE / STEPPER */}
          <div className="relative">
            <div className="hidden md:block absolute top-12 left-16 right-16 h-0.5 bg-gradient-to-r from-coral/40 via-mustard/50 to-sage/50 z-0" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
              {/* Step 1 */}
              <div className="bg-white/95 backdrop-blur rounded-3xl p-8 border border-[#e6d6c2] shadow-warm-sm hover:shadow-warm-md transition-all flex flex-col justify-between group relative">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-coral/10 text-coral flex items-center justify-center font-serif text-xl font-bold border border-coral/20 shadow-sm group-hover:scale-110 transition-transform">
                      01
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-cream-200 text-coral flex items-center justify-center">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-plum mb-3">
                    Upload &amp; Parse
                  </h3>
                  <p className="text-plum-muted text-sm leading-relaxed mb-6">
                    Add your PDF, DOCX, or TXT file. DocMind extracts text
                    cleanly via LangChain loaders while retaining document and
                    page metadata.
                  </p>
                </div>
                <div className="pt-4 border-t border-cream-200 flex items-center text-xs font-semibold text-plum">
                  <span className="text-coral mr-2">✦</span> PDF, DOCX &amp; TXT
                  extraction
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-white/95 backdrop-blur rounded-3xl p-8 border border-[#e6d6c2] shadow-warm-sm hover:shadow-warm-md transition-all flex flex-col justify-between group relative">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-mustard/20 text-mustard-dark flex items-center justify-center font-serif text-xl font-bold border border-mustard/30 shadow-sm group-hover:scale-110 transition-transform">
                      02
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-cream-200 text-mustard-dark flex items-center justify-center">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-plum mb-3">
                    Chunk &amp; Embed
                  </h3>
                  <p className="text-plum-muted text-sm leading-relaxed mb-6">
                    Text is split into 1000-character chunks with overlap,
                    embedded with Gemini, and persisted in ChromaDB with a
                    unique document ID.
                  </p>
                </div>
                <div className="pt-4 border-t border-cream-200 flex items-center text-xs font-semibold text-plum">
                  <span className="text-mustard-dark mr-2">✦</span> One-time
                  vector indexing
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-white/95 backdrop-blur rounded-3xl p-8 border border-[#e6d6c2] shadow-warm-sm hover:shadow-warm-md transition-all flex flex-col justify-between group relative">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-sage/15 text-sage flex items-center justify-center font-serif text-xl font-bold border border-sage/30 shadow-sm group-hover:scale-110 transition-transform">
                      03
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-cream-200 text-sage flex items-center justify-center">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-plum mb-3">
                    Retrieve &amp; Chat
                  </h3>
                  <p className="text-plum-muted text-sm leading-relaxed mb-6">
                    Ask natural questions. DocMind retrieves matching chunks for
                    your document and Gemini synthesizes an answer with source
                    citations.
                  </p>
                </div>
                <div className="pt-4 border-t border-cream-200 flex items-center text-xs font-semibold text-plum">
                  <span className="text-sage mr-2">✦</span> Grounded facts,
                  zero guesswork
                </div>
              </div>
            </div>
          </div>

          {/* FULL-WIDTH EDITORIAL BOTTOM CTA BANNER */}
          <div className="mt-20 bg-cream-100 rounded-3xl p-8 sm:p-12 border border-[#e6d6c2] shadow-warm-md relative overflow-hidden">
            <div className="absolute -right-16 -top-16 w-60 h-60 bg-coral/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-2 text-center md:text-left max-w-2xl">
                <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-plum">
                  Ready to converse with your documents?
                </h3>
                <p className="text-plum-muted text-sm sm:text-base leading-relaxed">
                  Drop your report, manual, or research paper to start semantic
                  question-answering right away.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 shrink-0">
                <button
                  type="button"
                  className="px-6 py-3.5 rounded-full bg-plum hover:bg-plum-light text-cream font-semibold text-sm transition-all shadow-warm-sm"
                  onClick={onOpenChat}
                >
                  Open Chat
                </button>
                <button
                  type="button"
                  className="px-7 py-3.5 rounded-full bg-coral hover:bg-coral-hover text-white font-semibold text-sm transition-all shadow-coral-glow"
                  onClick={onOpenUploadModal}
                >
                  + Upload New File
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
