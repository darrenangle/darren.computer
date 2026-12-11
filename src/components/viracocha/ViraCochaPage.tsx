import React, { useCallback, useEffect, useRef, useState } from "react";
import type { AspectKey, ViraAspect, ViraManifest, ViraTrack, ViraVersion } from "./types";
import "./ViraCochaPage.css";

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(2)} GB`;
  const mb = bytes / (1024 * 1024);
  return `${Math.round(mb)} MB`;
}

function buildPreviewDownloadName(track: ViraTrack, version: ViraVersion, asp: ViraAspect): string {
  const cleanTitle = track.title.replace(/[^a-zA-Z0-9.]+/g, "_").replace(/^_|_$/g, "");
  const m = version.id.match(/-alt-(\d+)$/);
  const alt = m ? `_Alt_${m[1]}` : version.role === "alt" ? "_Alt" : "";
  return `${track.number}_${cleanTitle}${alt}_${asp.key}_preview.mp4`;
}

interface VideoCardProps {
  track: ViraTrack;
  version: ViraVersion;
  isFirstForTrack: boolean;
  onPlayVideo: (el: HTMLVideoElement) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({
  track,
  version,
  isFirstForTrack,
  onPlayVideo,
}) => {
  const [aspectKey, setAspectKey] = useState<AspectKey>("16x9");

  const activeAspect =
    version.aspects.find((a) => a.key === aspectKey) || version.aspects[0];

  const isAlt = version.role === "alt";
  const versionTag = isAlt ? " (Alt)" : "";

  return (
    <section
      id={isFirstForTrack ? `track-${track.number}` : `track-${version.id}`}
      className={`vira-track ${isAlt ? "vira-track-alt" : ""}`}
    >
      <div className="vira-track-top">
        <div className="vira-track-heading">
          <span className="vira-track-num">{track.number}</span>
          <h2 className="vira-track-title">{track.title}</h2>
          {isAlt && <span className="vira-alt-badge">Alt</span>}
          {!isAlt && track.feat && <span className="vira-track-feat">{track.feat}</span>}
        </div>
      </div>

      <div className="vira-stage" data-aspect={activeAspect.key}>
        {activeAspect.previewUrl ? (
          <video
            key={activeAspect.previewUrl}
            className="vira-video"
            controls
            playsInline
            loop
            preload="none"
            poster={activeAspect.posterUrl || undefined}
            onPlay={(e) => onPlayVideo(e.currentTarget)}
          >
            <source src={activeAspect.previewUrl} type="video/mp4" />
          </video>
        ) : (
          <div className="vira-stage-empty">Unavailable</div>
        )}
      </div>

      <div className="vira-ratios" role="group" aria-label="Aspect ratio previews and downloads">
        {version.aspects.map((asp) => {
          const isSelected = asp.key === activeAspect.key;
          const compSize = formatBytes(asp.previewBytes || 0);
          const ytSize = formatBytes(asp.youtubeBytes || 0);
          const fullSize = formatBytes(asp.bytes || 0);
          return (
            <div
              key={asp.key}
              className={`vira-ratio-card ${isSelected ? "is-selected" : ""}`}
            >
              <button
                type="button"
                className="vira-thumb-btn"
                onClick={() => setAspectKey(asp.key)}
                aria-pressed={isSelected}
                aria-label={`Preview ${asp.label}`}
              >
                <div className="vira-thumb-frame">
                  {asp.posterUrl ? (
                    <img
                      src={asp.posterUrl}
                      alt={`${track.title} ${asp.label}`}
                      className="vira-thumb-img"
                      loading="lazy"
                    />
                  ) : (
                    <span className="vira-thumb-fallback">{asp.label}</span>
                  )}
                </div>
                <span className="vira-ratio-label">{asp.label}</span>
              </button>

              <div className="vira-dl-list">
                {(() => {
                  const isWavMaster = asp.audioFormat === "wav" || Boolean(version.hasFullWav);
                  const kindLabel = isWavMaster ? "Full Master" : "Full Loop";
                  const audioLabel = isWavMaster ? "WAV audio" : "No audio";
                  const fullTitle = isWavMaster
                    ? `Download full master (uncompressed 24-bit WAV) — ${track.number} ${track.title}${versionTag} ${asp.label}`
                    : `Download full loop (no audio) — ${track.number} ${track.title}${versionTag} ${asp.label}`;
                  return asp.driveUrl ? (
                    <a
                      href={asp.driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="vira-dl-row is-full"
                      title={fullTitle}
                    >
                      <span className="vira-dl-text">
                        <span className="vira-dl-kind">{kindLabel}</span>
                        <span className="vira-dl-sub">
                          {audioLabel}{fullSize ? ` · ${fullSize}` : ""}
                        </span>
                      </span>
                      <span className="vira-dl-arrow" aria-hidden="true">↓</span>
                    </a>
                  ) : (
                    <div
                      className="vira-dl-row is-full is-pending"
                      title="Full asset Drive link uploading"
                    >
                      <span className="vira-dl-text">
                        <span className="vira-dl-kind">{kindLabel}</span>
                        <span className="vira-dl-sub">
                          {audioLabel}{fullSize ? ` · ${fullSize}` : ""}
                        </span>
                      </span>
                      <span className="vira-dl-arrow" aria-hidden="true">↓</span>
                    </div>
                  );
                })()}

                {asp.youtubeDriveUrl && (
                  <a
                    href={asp.youtubeDriveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vira-dl-row is-youtube"
                    title={`Download YouTube HD (${asp.youtubeLabel || "HD"}, uncompressed 24-bit WAV .mov) — ${track.number} ${track.title}${versionTag} ${asp.label}`}
                  >
                    <span className="vira-dl-text">
                      <span className="vira-dl-kind">YouTube HD</span>
                      <span className="vira-dl-sub">
                        {asp.youtubeLabel ? `${asp.youtubeLabel} WAV` : "HD WAV"}
                        {ytSize ? ` · ${ytSize}` : ""}
                      </span>
                    </span>
                    <span className="vira-dl-arrow" aria-hidden="true">↓</span>
                  </a>
                )}

                {asp.previewUrl && (
                  <a
                    href={asp.previewUrl}
                    download={buildPreviewDownloadName(track, version, asp)}
                    target={asp.previewUrl.startsWith("http") ? "_blank" : undefined}
                    rel={asp.previewUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="vira-dl-row is-web"
                    title={`Download web preview (AAC) — ${track.number} ${track.title}${versionTag} ${asp.label}`}
                  >
                    <span className="vira-dl-text">
                      <span className="vira-dl-kind">Preview</span>
                      <span className="vira-dl-sub">
                        Web MP4{compSize ? ` · ${compSize}` : ""}
                      </span>
                    </span>
                    <span className="vira-dl-arrow" aria-hidden="true">↓</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export const ViraCochaPage: React.FC = () => {
  const [status, setStatus] = useState<"checking" | "locked" | "open">("checking");
  const [manifest, setManifest] = useState<ViraManifest | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const activeVideoRef = useRef<HTMLVideoElement | null>(null);

  const loadManifest = useCallback(async () => {
    const res = await fetch("/api/vira-manifest", { credentials: "same-origin" });
    if (res.status === 401) {
      setStatus("locked");
      return;
    }
    if (!res.ok) {
      setError("Could not load assets.");
      setStatus("locked");
      return;
    }
    const data = (await res.json()) as ViraManifest;
    setManifest(data);
    setStatus("open");
  }, []);

  const checkSessionAndLoad = useCallback(async () => {
    try {
      const authRes = await fetch("/api/vira-auth", { credentials: "same-origin" });
      if (!authRes.ok) {
        setStatus("locked");
        return;
      }
      const authData = (await authRes.json()) as { authenticated?: boolean };
      if (!authData.authenticated) {
        setStatus("locked");
        return;
      }
      await loadManifest();
    } catch {
      setStatus("locked");
    }
  }, [loadManifest]);

  useEffect(() => {
    const prevTitle = document.title;
    const prevBg = document.body.style.backgroundColor;
    document.title = "VIRACOCHA — 1.618";
    document.body.style.backgroundColor = "#070705";
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    let createdMeta = false;
    const prevRobots = meta?.content || "";
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
      createdMeta = true;
    }
    meta.content = "noindex, nofollow";
    return () => {
      document.title = prevTitle;
      document.body.style.backgroundColor = prevBg;
      if (createdMeta && meta) {
        meta.remove();
      } else if (meta) {
        meta.content = prevRobots;
      }
    };
  }, []);

  useEffect(() => {
    void checkSessionAndLoad();
  }, [checkSessionAndLoad]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/vira-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setError(body.error || "Incorrect password.");
        setSubmitting(false);
        return;
      }
      setPassword("");
      await loadManifest();
    } catch {
      setError("Connection error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePlayVideo = useCallback((el: HTMLVideoElement) => {
    if (activeVideoRef.current && activeVideoRef.current !== el) {
      activeVideoRef.current.pause();
    }
    activeVideoRef.current = el;
  }, []);

  if (status === "checking") {
    return <div className="vira-root" />;
  }

  if (status === "locked") {
    return (
      <div className="vira-root">
        <div className="vira-gate">
          <div className="vira-gate-card">
            <div className="vira-gate-mark">
              <h1 className="vira-gate-title">1.618</h1>
              <span className="vira-gate-sub">ViraCocha</span>
            </div>

            <form className="vira-gate-form" onSubmit={handleLogin}>
              <input
                type="password"
                className="vira-input"
                placeholder="Password"
                autoComplete="current-password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                aria-label="Password"
              />
              <button
                type="submit"
                className="vira-submit"
                disabled={submitting || !password.trim()}
              >
                {submitting ? "..." : "Enter"}
              </button>
              {error && <p className="vira-error" role="alert">{error}</p>}
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="vira-root">
      <header className="vira-header">
        <div className="vira-header-inner">
          <div className="vira-brand">
            <span className="vira-brand-main">ViraCocha</span>
            <span className="vira-brand-ep">1.618</span>
          </div>
          {manifest?.driveFolderUrl && (
            <div className="vira-header-actions">
              <a
                href={manifest.driveFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="vira-ghost-btn"
              >
                Download All ↓
              </a>
            </div>
          )}
        </div>
      </header>

      {manifest && (
        <>
          <nav className="vira-track-nav" aria-label="Tracks">
            {manifest.tracks.map((tr) => (
              <a key={tr.id} href={`#track-${tr.number}`} className="vira-track-jump">
                {tr.number} {tr.title}
              </a>
            ))}
          </nav>

          <main className="vira-main">
            {manifest.tracks.flatMap((tr) =>
              tr.versions.map((ver, idx) => (
                <VideoCard
                  key={ver.id}
                  track={tr}
                  version={ver}
                  isFirstForTrack={idx === 0}
                  onPlayVideo={handlePlayVideo}
                />
              ))
            )}
          </main>
        </>
      )}
    </div>
  );
};

export default ViraCochaPage;
