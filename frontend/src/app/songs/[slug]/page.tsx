'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { LyricLine, Song } from '@/types/song';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

function getYoutubeEmbedUrl(url?: string) {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export default function SongPlayerPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [song, setSong] = useState<Song | null>(null);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [showFurigana, setShowFurigana] = useState(true);
  const [showRomaji, setShowRomaji] = useState(true);
  const [showVietnamese, setShowVietnamese] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [draftLyrics, setDraftLyrics] = useState<LyricLine[]>([]);
  const [saving, setSaving] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!slug) return;
    fetch(`${API_URL}/api/songs/${slug}`)
      .then((res) => res.json())
      .then((data: Song) => {
        setSong(data);
        setDraftLyrics(data.lyrics || []);
      });
  }, [slug]);

  const activeIndex = (() => {
    if (!song?.lyrics?.length) return -1;
    let found = -1;
    for (let i = 0; i < song.lyrics.length; i++) {
      if (currentTimeMs >= song.lyrics[i].startTimeMs) {
        found = i;
      } else {
        break;
      }
    }
    return found;
  })();

  useEffect(() => {
    if (!isEditing && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeIndex, isEditing]);

  const handleSeek = (timeMs: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = timeMs / 1000;
      audioRef.current.play();
    } else if (videoRef.current) {
      videoRef.current.currentTime = timeMs / 1000;
      videoRef.current.play();
    }
  };

  const handleLineChange = (index: number, field: keyof LyricLine, value: string | number) => {
    setDraftLyrics((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleAddLine = () => {
    setDraftLyrics((prev) => [
      ...prev,
      {
        lineOrder: prev.length + 1,
        startTimeMs: Math.round(currentTimeMs),
        kanjiText: '',
        furiganaText: '',
        romajiText: '',
        vietnameseText: '',
      },
    ]);
  };

  const handleRemoveLine = (index: number) => {
    setDraftLyrics((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveLyrics = async () => {
    if (!song) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/songs/${song.id}/lyrics`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draftLyrics),
      });
      if (res.ok) {
        const updated: Song = await res.json();
        setSong(updated);
        setDraftLyrics(updated.lyrics || []);
        setIsEditing(false);
      }
    } finally {
      setSaving(false);
    }
  };

  if (!song) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        Đang tải bài hát...
      </div>
    );
  }

  const coverSrc = song.coverUrl
    ? song.coverUrl.startsWith('http')
      ? song.coverUrl
      : `${API_URL}${song.coverUrl}`
    : null;

  const audioSrc = song.audioUrl
    ? song.audioUrl.startsWith('http')
      ? song.audioUrl
      : `${API_URL}${song.audioUrl}`
    : null;

  const uploadedVideoSrc =
    song.videoType === 'UPLOAD' && song.videoUrl
      ? song.videoUrl.startsWith('http')
        ? song.videoUrl
        : `${API_URL}${song.videoUrl}`
      : null;

  const youtubeEmbedSrc =
    song.videoType === 'YOUTUBE' ? getYoutubeEmbedUrl(song.videoUrl) : null;

  const activeLine = activeIndex >= 0 ? song.lyrics[activeIndex] : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <Link href="/" className="text-sm font-medium text-slate-400 hover:text-white">
            ← Thư viện nhạc
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              onClick={() => setShowFurigana(!showFurigana)}
              className={`rounded-lg px-3 py-1.5 font-medium transition ${
                showFurigana ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'
              }`}
            >
              Furigana
            </button>
            <button
              onClick={() => setShowRomaji(!showRomaji)}
              className={`rounded-lg px-3 py-1.5 font-medium transition ${
                showRomaji ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'
              }`}
            >
              Romaji
            </button>
            <button
              onClick={() => setShowVietnamese(!showVietnamese)}
              className={`rounded-lg px-3 py-1.5 font-medium transition ${
                showVietnamese ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'
              }`}
            >
              Tiếng Việt
            </button>
            <button
              onClick={() => {
                setDraftLyrics(song.lyrics || []);
                setIsEditing(!isEditing);
              }}
              className="ml-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 font-medium text-amber-300 hover:bg-amber-500/20"
            >
              {isEditing ? 'Đóng chỉnh sửa' : '✎ Chỉnh sửa lời dịch'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="sticky top-20 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            {uploadedVideoSrc ? (
              <video
                ref={videoRef}
                src={uploadedVideoSrc}
                controls
                onTimeUpdate={(e) => setCurrentTimeMs(e.currentTarget.currentTime * 1000)}
                className="w-full rounded-xl bg-black shadow-lg"
              />
            ) : youtubeEmbedSrc ? (
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black shadow-lg">
                <iframe
                  src={youtubeEmbedSrc}
                  title={song.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : (
              <div className="mx-auto aspect-square max-w-xs overflow-hidden rounded-xl bg-slate-800 shadow-lg">
                {coverSrc ? (
                  <img src={coverSrc} alt={song.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-5xl text-slate-600">
                    ♪
                  </div>
                )}
              </div>
            )}

            <div className="mt-5 text-center">
              <h1 className="text-xl font-bold text-white">{song.title}</h1>
              <p className="mt-1 text-sm text-slate-400">{song.artistName}</p>
            </div>

            {audioSrc && (
              <audio
                ref={audioRef}
                src={audioSrc}
                controls
                onTimeUpdate={(e) => setCurrentTimeMs(e.currentTarget.currentTime * 1000)}
                className="mt-5 w-full"
              />
            )}

            <div className="mt-6 min-h-[120px] rounded-xl border border-slate-800 bg-slate-950/90 p-4 text-center">
              {activeLine && activeLine.kanjiText ? (
                <div className="space-y-1.5">
                  {showFurigana && activeLine.furiganaText && (
                    <p className="text-xs text-cyan-400">{activeLine.furiganaText}</p>
                  )}
                  <p className="text-lg font-bold text-white">{activeLine.kanjiText}</p>
                  {showRomaji && activeLine.romajiText && (
                    <p className="text-sm italic text-slate-300">{activeLine.romajiText}</p>
                  )}
                  {showVietnamese && activeLine.vietnameseText && (
                    <p className="text-sm font-medium text-amber-300">
                      {activeLine.vietnameseText}
                    </p>
                  )}
                </div>
              ) : (
                <p className="py-6 text-sm text-slate-500">♪ Đang phát nhạc dạo...</p>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {isEditing ? (
            <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-bold text-amber-300">Chỉnh sửa lời dịch & mốc thời gian</h2>
                <div className="flex gap-2">
                  <button
                    onClick={handleAddLine}
                    className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
                  >
                    + Thêm dòng
                  </button>
                  <button
                    onClick={handleSaveLyrics}
                    disabled={saving}
                    className="rounded-lg bg-cyan-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                  >
                    {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {draftLyrics.map((line, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-400">Dòng #{idx + 1}</span>
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-slate-400">Thời gian (ms):</label>
                        <input
                          type="number"
                          value={line.startTimeMs}
                          onChange={(e) =>
                            handleLineChange(idx, 'startTimeMs', Number(e.target.value))
                          }
                          className="w-24 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white"
                        />
                        <button
                          onClick={() => handleRemoveLine(idx)}
                          className="text-xs text-red-400 hover:text-red-300"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      placeholder="Kanji / Tiếng Nhật gốc"
                      value={line.kanjiText}
                      onChange={(e) => handleLineChange(idx, 'kanjiText', e.target.value)}
                      className="w-full rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-sm text-white"
                    />
                    <input
                      type="text"
                      placeholder="Furigana (Hiragana)"
                      value={line.furiganaText}
                      onChange={(e) => handleLineChange(idx, 'furiganaText', e.target.value)}
                      className="w-full rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-cyan-300"
                    />
                    <input
                      type="text"
                      placeholder="Romaji"
                      value={line.romajiText}
                      onChange={(e) => handleLineChange(idx, 'romajiText', e.target.value)}
                      className="w-full rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300"
                    />
                    <input
                      type="text"
                      placeholder="Bản dịch tiếng Việt"
                      value={line.vietnameseText}
                      onChange={(e) => handleLineChange(idx, 'vietnameseText', e.target.value)}
                      className="w-full rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-200"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:p-6">
              {song.lyrics?.map((line, idx) => {
                if (!line.kanjiText && !line.vietnameseText) return null;
                const isActive = idx === activeIndex;

                return (
                  <div
                    key={line.id || idx}
                    ref={isActive ? activeLineRef : null}
                    onClick={() => handleSeek(line.startTimeMs)}
                    className={`cursor-pointer rounded-xl px-4 py-3 transition ${
                      isActive
                        ? 'border border-cyan-500/40 bg-cyan-500/10 shadow-sm'
                        : 'hover:bg-slate-900'
                    }`}
                  >
                    {showFurigana && line.furiganaText && (
                      <p className="text-xs text-cyan-400/90">{line.furiganaText}</p>
                    )}
                    <p
                      className={`text-base font-semibold ${
                        isActive ? 'text-white' : 'text-slate-200'
                      }`}
                    >
                      {line.kanjiText}
                    </p>
                    {showRomaji && line.romajiText && (
                      <p className="mt-0.5 text-xs italic text-slate-400">{line.romajiText}</p>
                    )}
                    {showVietnamese && line.vietnameseText && (
                      <p
                        className={`mt-1 text-sm ${
                          isActive ? 'font-medium text-amber-300' : 'text-slate-300'
                        }`}
                      >
                        {line.vietnameseText}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}