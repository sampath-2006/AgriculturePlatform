import { useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatusBadge from "../components/common/StatusBadge";
import NewsCard from "../components/news/NewsCard";
import NewsCardSkeleton from "../components/news/NewsCardSkeleton";
import { useNews } from "../hooks/useNews";

function formatRelativeTime(value) {
  if (!value) {
    return "waiting for the latest stories";
  }

  const diffSeconds = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 1000));
  if (diffSeconds < 60) {
    return `${diffSeconds}s ago`;
  }

  const diffMinutes = Math.round(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}d ago`;
}

export default function NewsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");

  const {
    articles,
    trendingTopics,
    availableCategories,
    lastUpdated,
    status,
    error,
    isRefreshing,
    refreshNow,
  } = useNews({
    searchTerm: appliedSearch,
    category: selectedCategory,
    sortOrder,
    autoRefreshMs: 300000,
  });

  const categoryOptions = availableCategories.length
    ? availableCategories
    : [{ value: "all", label: "All News" }];

  const topSources = useMemo(() => {
    const counts = new Map();
    articles.forEach((article) => {
      counts.set(article.sourceName, (counts.get(article.sourceName) || 0) + 1);
    });

    return [...counts.entries()]
      .sort((left, right) => right[1] - left[1])
      .slice(0, 3);
  }, [articles]);

  const handleSearch = (event) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
  };

  const showLoadingGrid = (status === "loading" || status === "refreshing") && !articles.length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="News Desk"
        title="Latest agriculture news"
        description="Stay updated with farming trends, crop updates, policy changes, weather stories, and fresh ideas shaping the season."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 shadow-sm">
              <span className="inline-flex h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
              <span className="font-semibold">Fresh stories</span>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
              Last updated: <span className="font-semibold text-slate-950">{formatRelativeTime(lastUpdated)}</span>
            </div>
            <button
              type="button"
              onClick={refreshNow}
              disabled={isRefreshing}
              className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isRefreshing ? "Refreshing..." : "Refresh news"}
            </button>
          </div>
        }
      />

      <SectionCard
        title="Search and discover"
        description="Search by keyword, explore a topic, and sort stories to focus on what matters most to you."
      >
        <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr_0.9fr_auto]">
          <form onSubmit={handleSearch} className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">Search stories</span>
            <div className="flex gap-3">
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Try crop, policy, mandi, rainfall..."
                className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
              />
              <button
                type="submit"
                className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
              >
                Search
              </button>
            </div>
          </form>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">Category</span>
            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
            >
              {categoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">Sort</span>
            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
            >
              <option value="latest">Latest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              setAppliedSearch("");
              setSelectedCategory("all");
              setSortOrder("latest");
            }}
            className="self-end rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
          >
            Clear
          </button>
        </div>
      </SectionCard>

      {error ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-800">
          {articles.length
            ? `${error} The most recent stories are still shown below.`
            : "We could not load agriculture news right now. Please try again."}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
        <SectionCard
          title="Latest news"
          description="Fresh stories from across agriculture, farming, weather, markets, and rural policy."
        >
          {showLoadingGrid ? (
            <div className="grid gap-5 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <NewsCardSkeleton key={index} />
              ))}
            </div>
          ) : articles.length ? (
            <div className="grid gap-5 md:grid-cols-2">
              {articles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
              <p className="text-lg font-semibold text-slate-900">No stories match this search</p>
              <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
                Try another keyword or switch to a broader category to see more agriculture updates.
              </p>
            </div>
          )}
        </SectionCard>

        <div className="space-y-6">
          <SectionCard
            title="Trending agriculture topics"
            description="Quick themes that are appearing often in the current news view."
          >
            <div className="flex flex-wrap gap-3">
              {trendingTopics.length ? (
                trendingTopics.map((topic) => (
                  <div
                    key={topic.label}
                    className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3"
                  >
                    <p className="text-sm font-semibold text-emerald-900">{topic.label}</p>
                    <p className="mt-1 text-xs text-emerald-700">{topic.count} related stories</p>
                  </div>
                ))
              ) : (
                <p className="text-sm leading-7 text-slate-500">
                  Trending topics will appear once fresh stories are loaded.
                </p>
              )}
            </div>
          </SectionCard>

          <SectionCard
            title="Top sources"
            description="Newsrooms contributing to the current view."
          >
            <div className="space-y-4">
              {topSources.length ? (
                topSources.map(([sourceName, count]) => (
                  <div
                    key={sourceName}
                    className="rounded-3xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <p className="text-sm font-semibold text-slate-900">{sourceName}</p>
                    <p className="mt-2 text-sm text-slate-600">{count} stories in this view</p>
                  </div>
                ))
              ) : (
                <p className="text-sm leading-7 text-slate-500">
                  Source highlights will appear when news stories are available.
                </p>
              )}
            </div>
          </SectionCard>

          <SectionCard
            title="Reading tips"
            description="A simple way to get more value from daily agriculture news."
          >
            <div className="space-y-4 text-sm leading-7 text-slate-600">
              <p>Search for crops, markets, or regions you care about and refresh whenever you want the latest stories.</p>
              <div className="flex flex-wrap gap-3">
                <StatusBadge tone="emerald">Fresh stories</StatusBadge>
                <StatusBadge tone="blue">Search by keyword</StatusBadge>
                <StatusBadge tone="amber">Browse by topic</StatusBadge>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
