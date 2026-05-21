import { Anime } from "./types";
import { dummyAnime, allLanguages } from "./data";

const transformJikanAnime = (data: any): Anime => {
  let mappedStatus: "Ongoing" | "Completed" | "Upcoming" = "Completed";
  if (data.status === "Currently Airing") mappedStatus = "Ongoing";
  if (data.status === "Not yet aired") mappedStatus = "Upcoming";

  const dubs = ["English"];
  if (Math.random() > 0.2) dubs.push("Spanish", "French", "German");
  if (Math.random() > 0.5) dubs.push("Hindi", "Portuguese");
  if (Math.random() > 0.8) dubs.push("Italian", "Korean", "Russian");

  return {
    id: `jikan_${data.mal_id}`,
    title: data.title_english || data.title,
    originalTitle: data.title_japanese || data.title,
    synopsis: data.synopsis || "No synopsis available.",
    coverImage: data.images?.webp?.large_image_url || data.images?.jpg?.large_image_url || "",
    bannerImage: data.trailer?.images?.maximum_image_url || data.images?.webp?.large_image_url || data.images?.jpg?.large_image_url || "",
    genres: data.genres ? data.genres.map((g: any) => g.name) : [],
    year: data.year || (data.aired?.from ? new Date(data.aired.from).getFullYear() : 2024),
    score: data.score || 0,
    status: mappedStatus,
    type: data.type || "TV",
    episodes: data.episodes || 0,
    originalLanguage: "Japanese",
    dubLanguages: dubs,
  };
};

// Robust fetch helper with exponential backoff retries to combat Jikan API rate limiter (3 req/sec)
const fetchWithRetry = async (url: string, retries = 3, delay = 1500): Promise<any> => {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.status === 429) {
        console.warn(`Jikan API rate limited (429). Retrying attempt ${i + 1}/${retries} in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2;
        continue;
      }
      if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
      return await res.json();
    } catch (err) {
      if (i === retries - 1) throw err;
      console.warn(`Fetch error for ${url}. Retrying attempt ${i + 1}/${retries} in ${delay}ms...`, err);
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 1.5;
    }
  }
};

const mockTopMovies: Anime[] = [
  {
    id: "movie_1",
    title: "Your Name.",
    originalTitle: "君の名は。",
    synopsis: "Two strangers find themselves linked in a bizarre way. When a connection is formed, will distance be the only thing to keep them apart?",
    coverImage: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=600",
    bannerImage: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=1920",
    genres: ["Drama", "Romance", "Supernatural", "Fantasy"],
    year: 2016,
    score: 9.3,
    status: "Completed",
    type: "Movie",
    episodes: 1,
    originalLanguage: "Japanese",
    dubLanguages: ["English", "Spanish", "French", "German", "Hindi"],
  },
  {
    id: "movie_2",
    title: "Spirited Away",
    originalTitle: "千と千尋の神隠し",
    synopsis: "During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits, and where humans are changed into beasts.",
    coverImage: "https://images.unsplash.com/photo-1578632767115-351597fd24ec?auto=format&fit=crop&q=80&w=600",
    bannerImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=1920",
    genres: ["Adventure", "Supernatural", "Fantasy"],
    year: 2001,
    score: 9.4,
    status: "Completed",
    type: "Movie",
    episodes: 1,
    originalLanguage: "Japanese",
    dubLanguages: ["English", "Spanish", "French", "German", "Portuguese"],
  },
  {
    id: "movie_3",
    title: "Suzume",
    originalTitle: "すずめの戸締まり",
    synopsis: "A modern action-adventure road story where a 17-year-old girl named Suzume helps a mysterious young man close doors from outer-world ruins that are causing disasters across Japan.",
    coverImage: "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?auto=format&fit=crop&q=80&w=600",
    genres: ["Adventure", "Fantasy", "Drama"],
    year: 2022,
    score: 8.9,
    status: "Completed",
    type: "Movie",
    episodes: 1,
    originalLanguage: "Japanese",
    dubLanguages: ["English", "Hindi", "Spanish", "French", "Italian"],
  },
  {
    id: "movie_4",
    title: "A Silent Voice",
    originalTitle: "聲の形",
    synopsis: "A young man is mutually shunned by his classmates after he bullies a deaf girl to the point where she moves away. Years later, he sets off on a path for redemption.",
    coverImage: "https://images.unsplash.com/photo-1494232410401-ad00d5433cfa?auto=format&fit=crop&q=80&w=600",
    genres: ["Drama", "School"],
    year: 2016,
    score: 9.1,
    status: "Completed",
    type: "Movie",
    episodes: 1,
    originalLanguage: "Japanese",
    dubLanguages: ["English", "Spanish", "French", "German", "Korean"],
  }
];

export const fetchTopAnime = async (): Promise<Anime[]> => {
  try {
    const json = await fetchWithRetry("https://api.jikan.moe/v4/top/anime?limit=24&filter=bypopularity");
    return Array.from(new Map(json.data.map(transformJikanAnime).map((a: Anime) => [a.id, a])).values()) as Anime[];
  } catch (err) {
    console.warn("Failed to fetch top anime:", err);
    return dummyAnime.filter(a => a.isPopular);
  }
};

export const fetchTrendingAnime = async (): Promise<Anime[]> => {
  try {
    const json = await fetchWithRetry("https://api.jikan.moe/v4/seasons/now?limit=24");
    return Array.from(new Map(json.data.map(transformJikanAnime).map((a: Anime) => [a.id, a])).values()) as Anime[];
  } catch (err) {
    console.warn("Failed to fetch trending anime:", err);
    return dummyAnime.filter(a => a.isTrending);
  }
};

export const fetchMonthlyFamous = async (): Promise<Anime[]> => {
  try {
    const json = await fetchWithRetry("https://api.jikan.moe/v4/top/anime?limit=24&filter=favorite");
    return Array.from(new Map(json.data.map(transformJikanAnime).map((a: Anime) => [a.id, a])).values()) as Anime[];
  } catch (err) {
    console.warn("Fallback to offline dataset for monthly famous due to Jikan API limit:", err);
    // Fallback to top-rated or trending offline items
    return dummyAnime.filter(a => a.score >= 9.0);
  }
};

export const fetchTopMovies = async (): Promise<Anime[]> => {
  try {
    const json = await fetchWithRetry("https://api.jikan.moe/v4/top/anime?type=movie&limit=24");
    return json.data.map(transformJikanAnime) as Anime[];
  } catch (err) {
    console.warn("Fallback to offline movie collection due to Jikan API limit:", err);
    return mockTopMovies;
  }
};

export const searchAnime = async (query: string): Promise<Anime[]> => {
  try {
    const json = await fetchWithRetry(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=24`);
    
    // Check dummy anime
    const specificIds = ["10", "11", "12", "13", "14"];
    const matchingDummy = dummyAnime.filter(a => 
      (a.originalLanguage !== "Japanese" || specificIds.includes(a.id)) && 
      (a.title.toLowerCase().includes(query.toLowerCase()) || a.originalTitle?.toLowerCase().includes(query.toLowerCase()))
    );

    const apiAnimes = json.data.map(transformJikanAnime);
    const filteredApiAnimes = apiAnimes.filter((apiA: Anime) => !matchingDummy.some(ga => 
      ga.title.toLowerCase().includes(apiA.title.toLowerCase()) || apiA.title.toLowerCase().includes(ga.title.toLowerCase())
    ));

    const finalAnimes = [...matchingDummy, ...filteredApiAnimes];
    return Array.from(new Map(finalAnimes.map(a => [a.id, a])).values()) as Anime[];
  } catch (err) {
    console.warn("Failed to search anime, running client-side match:", err);
    return dummyAnime.filter((anime) => anime.title.toLowerCase().includes(query.toLowerCase()));
  }
};
