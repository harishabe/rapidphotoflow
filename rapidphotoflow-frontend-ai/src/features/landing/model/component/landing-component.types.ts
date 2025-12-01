/**
 * Component props interfaces for landing components
 */

export interface LandingPresenterProps {
  isAuthenticated: boolean;
  searchQuery: string;
  selectedTrendingFilter: string | null;
  trendingSearches: string[];
  onSearchQueryChange: (query: string) => void;
  onSearch: (e: React.FormEvent) => void;
  onTrendingSearch: (term: string) => void;
  onTrendingFilter: (term: string) => void;
  onClearFilters: () => void;
}

