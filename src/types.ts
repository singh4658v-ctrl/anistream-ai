export interface Anime {
  id: string;
  title: string;
  originalTitle?: string;
  synopsis: string;
  coverImage: string;
  genres: string[];
  year: number;
  score: number;
  status: "Ongoing" | "Completed" | "Upcoming";
  type?: string;
  episodes: number;
  originalLanguage: string;
  dubLanguages: string[];
  bannerImage?: string;
  isPopular?: boolean;
  isTrending?: boolean;
}

export interface Recommendation {
  title: string;
  synopsis: string;
  genre: string[];
  year: number;
  score: number;
}
