import { useEffect, useMemo, useState } from "react";
import { getNews } from "../services/newsService";

const DEFAULT_REFRESH_INTERVAL = 300000;

function sortArticles(articles, sortOrder) {
  const sortedArticles = [...articles];

  sortedArticles.sort((left, right) => {
    const leftDate = new Date(left.publishedAt || 0).getTime();
    const rightDate = new Date(right.publishedAt || 0).getTime();
    return sortOrder === "oldest" ? leftDate - rightDate : rightDate - leftDate;
  });

  return sortedArticles;
}

export function useNews({
  searchTerm = "",
  category = "all",
  sortOrder = "latest",
  autoRefreshMs = DEFAULT_REFRESH_INTERVAL,
} = {}) {
  const [articles, setArticles] = useState([]);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [lastUpdated, setLastUpdated] = useState("");
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchNews = async ({ silent = false } = {}) => {
      try {
        if (isMounted) {
          setError("");
          setStatus((current) => (silent && articles.length ? "ready" : articles.length ? "refreshing" : "loading"));
          setIsRefreshing(true);
        }

        const payload = await getNews({
          q: searchTerm.trim(),
          category,
          limit: 12,
        });

        if (!isMounted) {
          return;
        }

        setArticles(sortArticles(payload.articles || [], sortOrder));
        setTrendingTopics(payload.trendingTopics || []);
        setAvailableCategories(payload.availableCategories || []);
        setLastUpdated(payload.lastUpdated || "");
        setStatus("ready");
      } catch (fetchError) {
        if (!isMounted) {
          return;
        }

        const message =
          fetchError.response?.data?.error ||
          fetchError.message ||
          "We could not load agriculture news right now.";

        setError(message);
        setStatus(articles.length ? "ready" : "error");
      } finally {
        if (isMounted) {
          setIsRefreshing(false);
        }
      }
    };

    fetchNews();
    const interval = setInterval(() => {
      fetchNews({ silent: true });
    }, autoRefreshMs);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [autoRefreshMs, category, searchTerm, sortOrder]);

  return useMemo(
    () => ({
      articles,
      trendingTopics,
      availableCategories,
      lastUpdated,
      status,
      error,
      isRefreshing,
      refreshNow: async () => {
        setIsRefreshing(true);
        try {
          const payload = await getNews({
            q: searchTerm.trim(),
            category,
            limit: 12,
          });
          setArticles(sortArticles(payload.articles || [], sortOrder));
          setTrendingTopics(payload.trendingTopics || []);
          setAvailableCategories(payload.availableCategories || []);
          setLastUpdated(payload.lastUpdated || "");
          setError("");
          setStatus("ready");
        } catch (fetchError) {
          const message =
            fetchError.response?.data?.error ||
            fetchError.message ||
            "We could not load agriculture news right now.";
          setError(message);
          setStatus(articles.length ? "ready" : "error");
        } finally {
          setIsRefreshing(false);
        }
      },
    }),
    [articles, availableCategories, category, error, isRefreshing, lastUpdated, searchTerm, sortOrder, status, trendingTopics]
  );
}
