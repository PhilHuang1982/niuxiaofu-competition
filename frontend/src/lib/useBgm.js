/**
 * useBgm — 背景音乐 Hook
 * 返回 [muted, toggleMute]
 * - 挂载时自动淡入播放（loop）
 * - 卸载时自动淡出停止
 * - 支持浏览器自动播放策略：首次需用户交互后才能播放
 */
import { useEffect, useRef, useState } from 'react';

const FADE_MS = 1200;
const STEPS   = 40;

export function useBgm(src, volume = 0.3) {
  const audioRef   = useRef(null);
  const targetVol  = useRef(volume);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (!src) return;

    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0;
    audioRef.current = audio;

    let fadeInTimer = null;

    const startPlayback = () => {
      audio.play().then(() => {
        let step = 0;
        const interval = FADE_MS / STEPS;
        const increment = targetVol.current / STEPS;
        fadeInTimer = setInterval(() => {
          step++;
          audio.volume = Math.min(targetVol.current, increment * step);
          if (step >= STEPS) clearInterval(fadeInTimer);
        }, interval);
      }).catch(() => {});
    };

    startPlayback();

    const onFirstInteraction = () => {
      if (audio.paused) startPlayback();
      window.removeEventListener('click', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
    };
    window.addEventListener('click', onFirstInteraction);
    window.addEventListener('keydown', onFirstInteraction);

    return () => {
      clearInterval(fadeInTimer);
      window.removeEventListener('click', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
      const startVol = audio.volume;
      if (startVol === 0) { audio.pause(); return; }
      const interval = FADE_MS / STEPS;
      const decrement = startVol / STEPS;
      let step = 0;
      const fadeOut = setInterval(() => {
        step++;
        audio.volume = Math.max(0, startVol - decrement * step);
        if (step >= STEPS) { clearInterval(fadeOut); audio.pause(); audio.src = ''; }
      }, interval);
    };
  }, [src]);

  function toggleMute() {
    const audio = audioRef.current;
    if (!audio) return;
    setMuted(prev => {
      const next = !prev;
      audio.volume = next ? 0 : targetVol.current;
      return next;
    });
  }

  return [muted, toggleMute];
}
