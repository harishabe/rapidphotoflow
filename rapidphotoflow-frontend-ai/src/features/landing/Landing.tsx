import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/context/AuthContext";
import { LandingPresenter } from "./components/LandingPresenter";

const TRENDING_SEARCHES = ["Birthday", "Wedding", "Vacation", "Party", "Office Event", "Travel"];

export default function Landing() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTrendingFilter, setSelectedTrendingFilter] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Filter featured images based on search query and trending filter
  const filteredImages = useMemo(() => {
    // This would normally come from an API, but for now we'll use static data
    // In a real implementation, you'd fetch filtered images from the backend
    return []; // Placeholder - will be handled in presenter
  }, [searchQuery, selectedTrendingFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() && isAuthenticated) {
      navigate(`/gallery?search=${encodeURIComponent(searchQuery)}`);
    } else if (searchQuery.trim()) {
      navigate("/login");
    }
  };

  const handleTrendingSearch = (term: string) => {
    setSearchQuery(term);
    setSelectedTrendingFilter(term);
    if (isAuthenticated) {
      navigate(`/gallery?search=${encodeURIComponent(term)}`);
    } else {
      navigate('/login');
    }
  };

  const handleTrendingFilter = (term: string) => {
    if (selectedTrendingFilter === term) {
      // Deselect if clicking the same filter
      setSelectedTrendingFilter(null);
      setSearchQuery("");
    } else {
      setSelectedTrendingFilter(term);
      setSearchQuery(term);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedTrendingFilter(null);
  };

  return (
    <LandingPresenter
      isAuthenticated={isAuthenticated}
      searchQuery={searchQuery}
      selectedTrendingFilter={selectedTrendingFilter}
      trendingSearches={TRENDING_SEARCHES}
      onSearchQueryChange={setSearchQuery}
      onSearch={handleSearch}
      onTrendingSearch={handleTrendingSearch}
      onTrendingFilter={handleTrendingFilter}
      onClearFilters={handleClearFilters}
    />
  );
}

