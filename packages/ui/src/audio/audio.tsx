"use client";
import { memo, useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "../_icons";
import { useComponentLocale } from "../config/locale-context";
import { cn } from "../lib/cn";
import { calcAudioProgress, formatAudioTime } from "./audio-core";
import type { AudioProps } from "./audio.types";

const LOCALE_FALLBACK = {
  label: "音频播放器",
  play: "播放",
  pause: "暂停",
  mute: "静音",
  unmute: "取消静音",
  progress: "播放进度",
};

function AudioImpl({
  src,
  title,
  size = "md",
  preload = "metadata",
  loop = false,
  autoPlay = false,
  muted: initialMuted = false,
  defaultDuration,
  disabled = false,
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  onError,
  className,
  "aria-label": ariaLabel,
  ...rest
}: AudioProps) {
  const locale = { ...LOCALE_FALLBACK, ...useComponentLocale().audio };
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(initialMuted);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(
    defaultDuration != null && Number.isFinite(defaultDuration) && defaultDuration > 0
      ? defaultDuration
      : 0,
  );

  // 切源时重置播放态与进度（保留 defaultDuration 兜底）
  useEffect(() => {
    setPlaying(false);
    setCurrentTime(0);
    setDuration(
      defaultDuration != null && Number.isFinite(defaultDuration) && defaultDuration > 0
        ? defaultDuration
        : 0,
    );
  }, [src, defaultDuration]);

  useEffect(() => {
    const el = audioRef.current;
    if (el) el.muted = muted;
  }, [muted]);

  const togglePlay = () => {
    if (disabled) return;
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      const p = el.play?.();
      if (p && typeof p.catch === "function") {
        p.catch(() => setPlaying(false));
      }
    } else {
      el.pause?.();
    }
  };

  const toggleMute = () => {
    if (disabled) return;
    const el = audioRef.current;
    const next = !muted;
    setMuted(next);
    if (el) el.muted = next;
  };

  const handleSeek = (nextTime: number) => {
    if (disabled) return;
    const el = audioRef.current;
    setCurrentTime(nextTime);
    if (el && Number.isFinite(nextTime)) {
      el.currentTime = nextTime;
    }
  };

  const pct = calcAudioProgress(currentTime, duration);
  const compact = size === "sm";

  return (
    <div
      {...rest}
      data-slot="audio"
      data-size={size}
      data-playing={playing ? "" : undefined}
      role="region"
      aria-label={ariaLabel ?? title ?? locale.label}
      className={cn(
        "flex w-full items-center rounded-[var(--hl-radius-control,var(--radius))] border border-hairline bg-surface text-foreground shadow-xs",
        compact ? "h-8 gap-2 px-2" : "min-h-11 gap-3 px-3 py-2",
        disabled && "opacity-[var(--hl-opacity-disabled,0.5)]",
        className,
      )}
    >
      <audio
        ref={audioRef}
        src={src}
        preload={preload}
        loop={loop}
        autoPlay={autoPlay}
        muted={muted}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onDurationChange={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => {
          const cur = e.currentTarget.currentTime;
          const dur =
            Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0
              ? e.currentTarget.duration
              : duration;
          setCurrentTime(cur);
          if (dur !== duration) setDuration(dur);
          onTimeUpdate?.(cur, dur);
        }}
        onPlay={() => {
          setPlaying(true);
          onPlay?.();
        }}
        onPause={() => {
          setPlaying(false);
          onPause?.();
        }}
        onEnded={() => {
          setPlaying(false);
          onEnded?.();
        }}
        onVolumeChange={(e) => {
          setMuted(e.currentTarget.muted);
        }}
        onError={() => {
          setPlaying(false);
          onError?.();
        }}
      />

      <button
        type="button"
        data-slot="audio-play"
        disabled={disabled}
        aria-label={playing ? locale.pause : locale.play}
        aria-pressed={playing}
        onClick={togglePlay}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground outline-none transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed",
          compact ? "size-6" : "size-8",
        )}
      >
        {playing ? (
          <Pause className={compact ? "size-3" : "size-3.5"} aria-hidden />
        ) : (
          <Play className={cn(compact ? "size-3" : "size-3.5", "translate-x-[0.5px]")} aria-hidden />
        )}
      </button>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        {!compact && title && (
          <div className="truncate text-xs font-medium leading-tight text-foreground">{title}</div>
        )}
        <div className="flex items-center gap-2">
          <div className="relative flex flex-1 items-center">
            <div className="pointer-events-none h-1.5 w-full overflow-hidden rounded-full bg-surface-hover">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-75"
                style={{ width: `${pct}%` }}
              />
            </div>
            <input
              type="range"
              data-slot="audio-progress"
              aria-label={locale.progress}
              min={0}
              max={duration > 0 ? duration : 100}
              step={0.1}
              value={duration > 0 ? Math.min(currentTime, duration) : 0}
              disabled={disabled || duration <= 0}
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
          </div>
          <span
            data-slot="audio-time"
            className="shrink-0 text-xs tabular-nums text-muted-foreground"
          >
            {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
          </span>
        </div>
      </div>

      <button
        type="button"
        data-slot="audio-mute"
        disabled={disabled}
        aria-label={muted ? locale.unmute : locale.mute}
        aria-pressed={muted}
        onClick={toggleMute}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed",
          compact ? "size-6" : "size-7",
        )}
      >
        {muted ? (
          <VolumeX className={compact ? "size-3.5" : "size-4"} aria-hidden />
        ) : (
          <Volume2 className={compact ? "size-3.5" : "size-4"} aria-hidden />
        )}
      </button>
    </div>
  );
}
AudioImpl.displayName = "Audio";

export const Audio = memo(AudioImpl);
Audio.displayName = "Audio";
