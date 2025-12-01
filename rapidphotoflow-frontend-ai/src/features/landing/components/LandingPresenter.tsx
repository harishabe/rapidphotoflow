import { useMemo } from "react";
import { Link } from "react-router-dom";
import { 
  Search,
  Sparkles, 
  Zap, 
  Cloud, 
  TrendingUp,
  ArrowRight,
  Camera,
  Layers,
  Users,
  X
} from "lucide-react";
import { Button } from "@/lib/ui/button";
import { Input } from "@/lib/ui/input";
import { cn } from "@/lib/utils";
import { ImageWithPlaceholder } from "@/lib/components/ImageWithPlaceholder";
import type { LandingPresenterProps } from "../model/component/landing-component.types";

// Sample featured images
const FEATURED_IMAGES = [
  { id: 1, url: "https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=600&h=800&fit=crop", category: "Nature", tags: ["nature", "outdoor", "landscape"] },
  { id: 2, url: "https://images.unsplash.com/photo-1682687221038-404cb8830901?w=400&h=600&fit=crop", category: "Travel", tags: ["travel", "vacation", "adventure"] },
  { id: 3, url: "https://images.unsplash.com/photo-1682687220063-4742bd7fd538?w=600&h=400&fit=crop", category: "Architecture", tags: ["architecture", "building", "city"] },
  { id: 4, url: "https://images.unsplash.com/photo-1682687982501-1e58ab814714?w=400&h=800&fit=crop", category: "Portrait", tags: ["portrait", "people", "portrait"] },
  { id: 5, url: "https://images.unsplash.com/photo-1682695796497-31a44224d6d6?w=600&h=600&fit=crop", category: "Food", tags: ["food", "dining", "restaurant"] },
  { id: 6, url: "https://images.unsplash.com/photo-1682695798256-28a674122872?w=400&h=500&fit=crop", category: "Wildlife", tags: ["wildlife", "animals", "nature"] },
  { id: 7, url: "https://images.unsplash.com/photo-1682695797221-8164ff1fafc9?w=500&h=700&fit=crop", category: "Street", tags: ["street", "urban", "city"] },
  { id: 8, url: "https://images.unsplash.com/photo-1682695796954-bad0d0f59ff1?w=600&h=800&fit=crop", category: "Landscape", tags: ["landscape", "nature", "outdoor"] },
  { id: 9, url: "https://images.unsplash.com/photo-1682685797742-42c9987a2c34?w=400&h=600&fit=crop", category: "City", tags: ["city", "urban", "architecture"] },
  { id: 10, url: "https://images.unsplash.com/photo-1682686581362-796145f79e85?w=600&h=400&fit=crop", category: "Abstract", tags: ["abstract", "art", "creative"] },
];

// Map trending searches to categories/tags for filtering
const TRENDING_TO_CATEGORIES: Record<string, string[]> = {
  "Birthday": ["portrait", "party", "celebration"],
  "Wedding": ["portrait", "celebration", "party"],
  "Vacation": ["travel", "vacation", "adventure", "landscape"],
  "Party": ["party", "celebration", "people"],
  "Office Event": ["people", "office", "event"],
  "Travel": ["travel", "vacation", "adventure", "landscape", "city"],
};

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI Classification",
    description: "Automatically classify your photos using advanced AI technology",
    color: "from-violet-500 to-purple-600"
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Process thousands of images in seconds with our optimized engine",
    color: "from-blue-500 to-cyan-600"
  },
  {
    icon: Cloud,
    title: "Cloud Storage",
    description: "Securely store and access your photos from anywhere",
    color: "from-green-500 to-emerald-600"
  },
  {
    icon: TrendingUp,
    title: "Smart Analytics",
    description: "Get insights about your photo collection and trends",
    color: "from-orange-500 to-red-600"
  }
];

export function LandingPresenter({
  isAuthenticated,
  searchQuery,
  selectedTrendingFilter,
  trendingSearches,
  onSearchQueryChange,
  onSearch,
  onTrendingSearch,
  onTrendingFilter,
  onClearFilters,
}: LandingPresenterProps) {
  // Filter featured images based on search query and trending filter
  const filteredImages = useMemo(() => {
    let images = FEATURED_IMAGES;

    // Filter by trending filter
    if (selectedTrendingFilter) {
      const categories = TRENDING_TO_CATEGORIES[selectedTrendingFilter] || [];
      images = images.filter((image) => {
        const imageTags = image.tags.map(tag => tag.toLowerCase());
        const imageCategory = image.category.toLowerCase();
        return categories.some(
          cat => imageTags.includes(cat.toLowerCase()) || imageCategory.includes(cat.toLowerCase())
        );
      });
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      images = images.filter((image) => {
        const matchesCategory = image.category.toLowerCase().includes(query);
        const matchesTags = image.tags.some(tag => tag.toLowerCase().includes(query));
        return matchesCategory || matchesTags;
      });
    }

    return images;
  }, [searchQuery, selectedTrendingFilter]);

  const hasActiveFilters = searchQuery.trim() || selectedTrendingFilter !== null;

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md border-b border-gray-100 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg">
                <Camera className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                RapidPhotoFlow
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard">
                    <Button variant="ghost" size="sm">Dashboard</Button>
                  </Link>
                  <Link to="/upload">
                    <Button size="sm" className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
                      Upload Photos
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="ghost" size="sm">Log in</Button>
                  </Link>
                  <Link to="/signup">
                    <Button size="sm" className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
                      Sign up
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
            Beautiful photos,
            <br />
            <span className="bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
              organized by AI
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            The internet's source for AI-powered photo organization. Upload, classify, and discover your memories instantly.
          </p>

          {/* Search Bar */}
          <form onSubmit={onSearch} className="relative max-w-2xl mx-auto mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search by event, location, or mood..."
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                className="w-full pl-12 pr-12 py-6 text-lg rounded-full border-2 border-gray-200 focus:border-violet-500 focus:ring-0 shadow-lg"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchQueryChange("")}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </form>

          {/* Active Filters */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
              {selectedTrendingFilter && (
                <span className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-violet-100 text-violet-700 rounded-full">
                  {selectedTrendingFilter}
                  <button
                    onClick={() => onTrendingFilter(selectedTrendingFilter)}
                    className="hover:text-violet-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {searchQuery.trim() && (
                <span className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-violet-100 text-violet-700 rounded-full">
                  Search: {searchQuery}
                  <button
                    onClick={() => onSearchQueryChange("")}
                    className="hover:text-violet-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              <button
                onClick={onClearFilters}
                className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 underline"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Trending Searches */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="text-sm text-gray-500">Trending:</span>
            {trendingSearches.map((term) => {
              const isSelected = selectedTrendingFilter === term;
              return (
                <button
                  key={term}
                  onClick={() => onTrendingFilter(term)}
                  className={cn(
                    "px-4 py-1.5 text-sm rounded-full transition-all",
                    isSelected
                      ? "bg-violet-600 text-white shadow-md font-medium"
                      : "text-gray-700 bg-gray-100 hover:bg-gray-200"
                  )}
                >
                  {term}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Featured Photos Grid */}
      <div className="px-4 pb-20">
        {filteredImages.length > 0 ? (
          <>
            {hasActiveFilters && (
              <div className="max-w-7xl mx-auto mb-6">
                <p className="text-sm text-gray-600">
                  Showing {filteredImages.length} {filteredImages.length === 1 ? 'result' : 'results'}
                  {selectedTrendingFilter && ` for "${selectedTrendingFilter}"`}
                  {searchQuery.trim() && ` matching "${searchQuery}"`}
                </p>
              </div>
            )}
            <div className="columns-2 md:columns-3 lg:columns-4 gap-4 max-w-7xl mx-auto">
              {filteredImages.map((image, index) => (
                <div
                  key={image.id}
                  className={cn(
                    "relative mb-4 break-inside-avoid group cursor-pointer rounded-lg overflow-hidden",
                    "transition-all duration-300 hover:shadow-2xl"
                  )}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <ImageWithPlaceholder
                    src={image.url}
                    alt={image.category}
                    className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-110"
                    placeholderClassName="rounded-lg"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <span className="inline-block px-3 py-1 text-xs font-medium text-white bg-white/20 backdrop-blur-sm rounded-full">
                        {image.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="max-w-7xl mx-auto text-center py-20">
            <div className="p-4 bg-gray-100 rounded-full w-fit mx-auto mb-4">
              <Search className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
            <p className="text-gray-500 mb-4">
              Try adjusting your search or filter criteria
            </p>
            <Button onClick={onClearFilters} variant="outline">
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {/* Features Section */}
      <div className="bg-gradient-to-br from-gray-50 to-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why choose RapidPhotoFlow?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Powerful features to organize, discover, and share your photo collection
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="relative group"
                >
                  <div className="p-6 bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 h-full">
                    <div className={cn(
                      "inline-flex p-3 rounded-xl bg-gradient-to-br mb-4",
                      feature.color
                    )}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="flex items-center justify-center mb-4">
                <Layers className="w-8 h-8 text-violet-600" />
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-2">1M+</div>
              <div className="text-gray-600">Photos Classified</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-violet-600" />
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-2">10K+</div>
              <div className="text-gray-600">Active Users</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-4">
                <TrendingUp className="w-8 h-8 text-violet-600" />
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-2">99.9%</div>
              <div className="text-gray-600">Classification Accuracy</div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to organize your photos?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join thousands of users who trust RapidPhotoFlow for their photo management
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup">
              <Button size="lg" className="bg-white text-violet-600 hover:bg-gray-100 gap-2 px-8">
                Get started for free
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            {!isAuthenticated && (
              <Link to="/login">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 gap-2 px-8">
                  Sign in
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <div className="p-1.5 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg">
                <Camera className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">
                RapidPhotoFlow
              </span>
            </div>
            <div className="text-sm text-gray-600">
              © 2025 RapidPhotoFlow. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

