import api from "../api/api";

const NEWS_API_URL = "/news";

export async function getNews(params = {}) {
  try {
    console.log("[newsService] Fetching agriculture news", {
      url: NEWS_API_URL,
      params,
    });

    const response = await api.get(NEWS_API_URL, {
      params,
      timeout: 15000,
    });

    console.log("[newsService] News response received", {
      articleCount: response.data?.articles?.length ?? 0,
      topicCount: response.data?.trendingTopics?.length ?? 0,
      lastUpdated: response.data?.lastUpdated ?? "",
    });

    return response.data;
  } catch (error) {
    console.error("[newsService] Failed to fetch agriculture news", error);
    throw error;
  }
}
