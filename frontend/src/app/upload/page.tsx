'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export default function UploadPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [artistName, setArtistName] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [rawLyrics, setRawLyrics] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !artistName.trim()) {
      setError('Vui lòng nhập tên bài hát và tên ca sĩ.');
      return;
    }
    if (!audioFile && !videoFile && !youtubeUrl.trim()) {
      setError('Vui lòng tải lên ít nhất một tệp MP3, MP4 hoặc dán link YouTube.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('artistName', artistName.trim());
      if (coverFile) formData.append('coverFile', coverFile);
      if (audioFile) formData.append('audioFile', audioFile);
      if (videoFile) formData.append('videoFile', videoFile);
      if (youtubeUrl.trim()) formData.append('youtubeUrl', youtubeUrl.trim());
      if (rawLyrics.trim()) formData.append('rawLyrics', rawLyrics.trim());

      const res = await fetch(`${API_URL}/api/songs`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Lỗi khi tải bài hát lên server.');

      const createdSong = await res.json();
      router.push(`/songs/${createdSong.slug}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/80">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-sm text-slate-400 hover:text-white">
            ← Quay lại trang chủ
          </Link>
          <span className="font-semibold text-cyan-400">Đăng bài hát mới</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
          <h1 className="text-xl font-bold">Tải lên bài hát J-Pop</h1>
          <p className="mt-1 text-sm text-slate-400">
            Tải tệp MP3 hoặc MP4 lên — hệ thống AI sẽ tự động nghe, canh mốc thời gian từng câu,
            phiên âm Furigana/Romaji và dịch sang tiếng Việt.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Tên bài hát *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Idol (アイドル)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Ca sĩ / Nghệ sĩ *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: YOASOBI"
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Tệp âm thanh (.mp3)
                </label>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:px-3 file:py-1.5 file:text-cyan-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Ảnh bìa (.jpg, .png)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-1.5 file:text-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Tệp Video MV (.mp4 - tùy chọn)
                </label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-1.5 file:text-slate-200"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Hoặc Link YouTube MV (tùy chọn)
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Lời bài hát gốc hoặc định dạng .lrc (Không bắt buộc — bỏ trống để AI tự nghe từ file nhạc)
              </label>
              <textarea
                rows={4}
                placeholder="Bỏ trống nếu bạn chỉ tải file MP3/MP4 lên..."
                value={rawLyrics}
                onChange={(e) => setRawLyrics(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-cyan-500 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'AI đang nghe nhạc, tách thời gian & dịch lời (vui lòng đợi)...'
                : 'Tải lên & Tự động dịch'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
