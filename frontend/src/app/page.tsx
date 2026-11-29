'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Song } from '@/types/song';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export default function HomePage() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/songs`)
      .then((res) => res.json())
      .then((data) => {
        setSongs(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredSongs = songs.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.artistName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-2xl font-bold tracking-tight text-cyan-400">
            Lyrica<span className="text-white">JP</span>
          </Link>
          <Link
            href="/upload"
            className="rounded-full bg-cyan-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            + Đăng bài hát mới
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Thư viện nhạc J-Pop</h1>
            <p className="text-sm text-slate-400">
              Nghe nhạc kèm phụ đề Kanji, Furigana, Romaji và lời dịch tiếng Việt đồng bộ
            </p>
          </div>
          <input
            type="text"
            placeholder="Tìm tên bài hát hoặc ca sĩ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none sm:w-72"
          />
        </div>

        {loading ? (
          <p className="py-12 text-center text-slate-400">Đang tải danh sách bài hát...</p>
        ) : filteredSongs.length === 0 ? (
          <p className="py-12 text-center text-slate-400">Chưa tìm thấy bài hát phù hợp.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredSongs.map((song) => {
              const coverSrc = song.coverUrl
                ? song.coverUrl.startsWith('http')
                  ? song.coverUrl
                  : `${API_URL}${song.coverUrl}`
                : null;

              return (
                <Link
                  key={song.id}
                  href={`/songs/${song.slug}`}
                  className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 transition hover:-translate-y-1 hover:border-cyan-500/50"
                >
                  <div className="aspect-square w-full overflow-hidden bg-slate-800">
                    {coverSrc ? (
                      <img
                        src={coverSrc}
                        alt={song.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl text-slate-600">
                        ♪
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h2 className="truncate font-semibold text-white group-hover:text-cyan-400">
                      {song.title}
                    </h2>
                    <p className="mt-1 truncate text-sm text-slate-400">{song.artistName}</p>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                      <span>{song.lyrics?.length || 0} dòng lời</span>
                      <span>{song.viewsCount} lượt nghe</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}