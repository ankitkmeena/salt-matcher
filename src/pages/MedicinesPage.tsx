import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchHeader } from '../components/SearchHeader';
import { MedicineCard } from '../components/MedicineCard';
import { Pagination } from '../components/Pagination';
import { SEED_MEDICINES } from '../data/seedData';
import { searchMedicines, findAlternatives } from '../utils/matcher';
import { Sparkles, ArrowUpDown } from 'lucide-react';
import { useBasket } from '../context/BasketContext';
import { useTranslation } from '../utils/i18n';

const CATEGORIES = [
  'All',
  'Diabetes',
  'Hypertension',
  'Cardiovascular',
  'Gastrointestinal',
  'Antibiotic',
  'Oncology',
  'Nephrology',
  'Neurology',
  'Pain & Analgesic',
  'Respiratory',
  'Thyroid',
];

type SortMode = 'default' | 'savings' | 'price_asc';

const ITEMS_PER_PAGE = 16;

export const MedicinesPage: React.FC = () => {
  const { t, lang } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || 'All';
  const pageParam = parseInt(searchParams.get('page') || '1', 10) || 1;

  const [query, setQuery] = useState(queryParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [onlyGenerics, setOnlyGenerics] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [currentPage, setCurrentPage] = useState(pageParam);

  const resultsTopRef = useRef<HTMLDivElement>(null);

  const {
    addToBasket,
    isInBasket,
    openComparison,
  } = useBasket();

  // Sync state when URL params change
  useEffect(() => {
    setQuery(queryParam);
  }, [queryParam]);

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    setCurrentPage(pageParam);
  }, [pageParam]);

  // Precompute max savings lookup map once for fast sorting
  const savingsMap = useMemo(() => {
    const map = new Map<number, number>();
    for (const m of SEED_MEDICINES) {
      map.set(m.id, findAlternatives(m, SEED_MEDICINES).max_savings_percentage);
    }
    return map;
  }, []);

  const updateUrlParams = (updates: { q?: string; category?: string; page?: number; resetPage?: boolean }) => {
    const newParams = new URLSearchParams(searchParams);

    if (updates.q !== undefined) {
      if (updates.q.trim()) newParams.set('q', updates.q);
      else newParams.delete('q');
    }

    if (updates.category !== undefined) {
      if (updates.category !== 'All') newParams.set('category', updates.category);
      else newParams.delete('category');
    }

    if (updates.resetPage) {
      newParams.delete('page');
      setCurrentPage(1);
    } else if (updates.page !== undefined) {
      if (updates.page > 1) newParams.set('page', updates.page.toString());
      else newParams.delete('page');
    }

    setSearchParams(newParams, { replace: true });
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    updateUrlParams({ q: val, resetPage: true });
  };

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    updateUrlParams({ category: cat, resetPage: true });
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    updateUrlParams({ page: newPage });
    if (resultsTopRef.current) {
      resultsTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 200, behavior: 'smooth' });
    }
  };

  // Filtered + sorted list
  const filteredMedicines = useMemo(() => {
    let list = searchMedicines(query, selectedCategory, SEED_MEDICINES);
    if (onlyGenerics) {
      list = list.filter((m) => m.is_jan_aushadhi === 1 || m.is_generic === 1);
    }
    if (sortMode === 'savings') {
      list = [...list].sort((a, b) => (savingsMap.get(b.id) || 0) - (savingsMap.get(a.id) || 0));
    } else if (sortMode === 'price_asc') {
      list = [...list].sort((a, b) => a.price_inr - b.price_inr);
    }
    return list;
  }, [query, selectedCategory, onlyGenerics, sortMode, savingsMap]);

  const totalItems = filteredMedicines.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const validatedPage = Math.min(Math.max(1, currentPage), Math.max(1, totalPages));

  const paginatedMedicines = useMemo(() => {
    const startIndex = (validatedPage - 1) * ITEMS_PER_PAGE;
    return filteredMedicines.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredMedicines, validatedPage]);

  return (
    <div className="flex flex-col gap-6 sm:gap-9 pb-14 sm:pb-24">
      <SearchHeader
        query={query}
        onQueryChange={handleQueryChange}
        selectedCategory={selectedCategory}
        onCategorySelect={handleCategorySelect}
        categories={CATEGORIES}
        onlyGenerics={onlyGenerics}
        onToggleOnlyGenerics={() => {
          setOnlyGenerics(!onlyGenerics);
          updateUrlParams({ resetPage: true });
        }}
      />

      <div ref={resultsTopRef} className="scroll-mt-24" />

      <section className="max-w-7xl w-full mx-auto px-5 sm:px-8 flex flex-col gap-6 sm:gap-8" aria-label="Medicine catalog results">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f1713] tracking-tight">
              {selectedCategory === 'All' ? t.allFormulations : selectedCategory}
            </h1>
            <span className="text-xs text-[#5f6c64] font-medium num">
              {totalItems} {lang === 'hi' ? 'दवाइयां' : 'results'}
              {totalPages > 1 && ` • ${validatedPage}/${totalPages}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#edf0ea] text-xs font-semibold text-[#3f4b44] shadow-card">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#245238]" />
              <select
                value={sortMode}
                onChange={(e) => {
                  setSortMode(e.target.value as SortMode);
                  updateUrlParams({ resetPage: true });
                }}
                className="bg-transparent outline-none cursor-pointer text-xs font-semibold text-[#0f1713] pr-1"
                aria-label="Sort medicines"
              >
                <option value="default">{lang === 'hi' ? 'क्रम: सामान्य' : 'Sort: Featured'}</option>
                <option value="savings">{lang === 'hi' ? 'सबसे अधिक बचत' : 'Biggest Savings'}</option>
                <option value="price_asc">{lang === 'hi' ? 'सबसे कम कीमत' : 'Lowest Price'}</option>
              </select>
            </label>
          </div>
        </div>

        {totalItems === 0 ? (
          <div className="text-center py-20 sm:py-28 px-6 bg-white rounded-3xl border border-[#edf0ea] shadow-card flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#ebf4ee] text-[#245238] flex items-center justify-center mb-1">
              <Sparkles className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#0f1713] tracking-tight">{t.noMedsFound}</h2>
            <p className="text-xs sm:text-sm text-[#5f6c64] max-w-md leading-relaxed">
              {t.noMedsDesc}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
                setOnlyGenerics(false);
                setSortMode('default');
                setCurrentPage(1);
                setSearchParams({});
              }}
              className="mt-2 text-xs font-bold text-white bg-[#10b981] hover:bg-[#059669] px-6 py-3 rounded-full transition-colors"
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
              {paginatedMedicines.map((medicine) => (
                <MedicineCard
                  key={medicine.id}
                  medicine={medicine}
                  onSelect={(med) => openComparison(med)}
                  onAddToBasket={addToBasket}
                  isInBasket={isInBasket(medicine.id)}
                />
              ))}
            </div>

            <div className="pt-4">
              <Pagination
                currentPage={validatedPage}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={ITEMS_PER_PAGE}
                onPageChange={handlePageChange}
              />
            </div>
          </>
        )}
      </section>
    </div>
  );
};
