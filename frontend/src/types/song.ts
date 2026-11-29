export interface LyricLine {
  id?: number;
  lineOrder: number;
  startTimeMs: number;
  kanjiText: string;
  furiganaText: string;
  romajiText: string;
  vietnameseText: string;
}

export interface Song {
  id: number;
  title: string;
  slug: string;
  artistName: string;
  coverUrl?: string;
  audioUrl?: string;
  videoUrl?: string;
  videoType: 'NONE' | 'UPLOAD' | 'YOUTUBE';
  viewsCount: number;
  createdAt: string;
  lyrics: LyricLine[];
}