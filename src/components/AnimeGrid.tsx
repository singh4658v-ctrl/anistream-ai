import React, { useState, useEffect } from "react";
import { Anime } from "../types";
import { AnimeCard } from "./AnimeCard";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

interface AnimeGridProps {
  title: string;
  animes: Anime[];
  onPlay: (anime: Anime) => void;
  itemsPerPage?: number;
}

export const AnimeGrid = React.memo(function AnimeGrid({ title, animes, onPlay, itemsPerPage }: AnimeGridProps) {
  const [currentPage, setCurrentPage] = useState(1);

  // Reset page when list of anime changes (filters, search, etc)
  useEffect(() => {
    setCurrentPage(1);
  }, [animes]);

  if (animes.length === 0) return null;

  const totalItems = animes.length;
  const totalPages = itemsPerPage ? Math.ceil(totalItems / itemsPerPage) : 1;
  const hasPagination = itemsPerPage && totalPages > 1;

  const displayAnimes = hasPagination
    ? animes.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    : animes;

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);

    // Smooth scroll to top of this specific section when switching pages
    const sectionId = title ? `grid-section-${title.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase()}` : undefined;
    if (sectionId) {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      let start = Math.max(1, currentPage - 2);
      let end = Math.min(totalPages, currentPage + 2);

      if (currentPage <= 3) {
        end = 5;
      } else if (currentPage >= totalPages - 2) {
        start = totalPages - 4;
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }
    return pages;
  };

  const sectionId = title ? `grid-section-${title.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase()}` : undefined;
  const startIdx = itemsPerPage ? (currentPage - 1) * itemsPerPage + 1 : 1;
  const endIdx = itemsPerPage ? Math.min(currentPage * itemsPerPage, totalItems) : totalItems;

  return (
    <section id={sectionId} className="py-8 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {title && (
          <h2 className="text-3xl font-black bg-gradient-to-r from-indigo-400 via-purple-400 to-amber-400 bg-clip-text text-transparent mb-8 tracking-tight drop-shadow-md">
            {title}
          </h2>
        )}
        
        <motion.div 
          key={currentPage}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6"
        >
          {displayAnimes.map(anime => (
            <AnimeCard key={anime.id} anime={anime} onClick={onPlay} />
          ))}
        </motion.div>

        {hasPagination && (
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-neutral-800/60 pt-6">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
              Showing <span className="text-amber-400 font-bold">{startIdx}</span>–<span className="text-amber-400 font-bold">{endIdx}</span> of <span className="text-indigo-400 font-bold">{totalItems}</span> releases
            </span>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`p-2.5 rounded-xl border transition-all duration-200 ${
                  currentPage === 1
                    ? "bg-neutral-950/40 border-neutral-900/60 text-neutral-600 cursor-not-allowed"
                    : "bg-neutral-900/80 border-neutral-800 text-neutral-300 hover:text-white hover:border-indigo-500/50 hover:bg-neutral-800 shadow-[0_2px_8px_rgba(0,0,0,0.3)] active:scale-95"
                }`}
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {currentPage > 3 && totalPages > 5 && (
                <>
                  <button
                    onClick={() => handlePageChange(1)}
                    className="w-10 h-10 rounded-xl border font-bold text-sm transition-all duration-200 bg-neutral-900/80 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 hover:bg-neutral-800 active:scale-95"
                  >
                    1
                  </button>
                  {currentPage > 4 && (
                    <span className="w-8 text-center text-neutral-600 font-mono text-sm select-none">...</span>
                  )}
                </>
              )}

              {getPageNumbers().map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`w-10 h-10 rounded-xl border font-bold text-sm transition-all duration-300 ${
                    currentPage === page
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.25)]"
                      : "bg-neutral-900/80 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 hover:bg-neutral-800 active:scale-95"
                  }`}
                >
                  {page}
                </button>
              ))}

              {currentPage < totalPages - 2 && totalPages > 5 && (
                <>
                  {currentPage < totalPages - 3 && (
                    <span className="w-8 text-center text-neutral-600 font-mono text-sm select-none">...</span>
                  )}
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    className="w-10 h-10 rounded-xl border font-bold text-sm transition-all duration-200 bg-neutral-900/80 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 hover:bg-neutral-800 active:scale-95"
                  >
                    {totalPages}
                  </button>
                </>
              )}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`p-2.5 rounded-xl border transition-all duration-200 ${
                  currentPage === totalPages
                    ? "bg-neutral-950/40 border-neutral-900/60 text-neutral-600 cursor-not-allowed"
                    : "bg-neutral-900/80 border-neutral-800 text-neutral-300 hover:text-white hover:border-indigo-500/50 hover:bg-neutral-800 shadow-[0_2px_8px_rgba(0,0,0,0.3)] active:scale-95"
                }`}
                aria-label="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
});

