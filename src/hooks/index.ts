import { useEffect, useRef, useState } from "react";
import type { Point } from "@/types";
import { pointAtProgress, splitRoute } from "@/utils/geo";

export function useClickOutside<T extends HTMLElement>(onOutside: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onOutside]);
  return ref;
}

/** Simulates network latency so skeleton states are visible. */
export function useFakeLoading(ms = 650) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return loading;
}

export function useCountdown(expiresAt?: number) {
  const calc = () => (expiresAt ? Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)) : 0);
  const [left, setLeft] = useState(calc);
  useEffect(() => {
    setLeft(calc());
    if (!expiresAt) return;
    const id = setInterval(() => setLeft(calc()), 500);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt]);
  return left;
}

interface TripOptions {
  route: Point[];
  seconds: number;
  totalMinutes: number;
  totalKm: number;
  initial?: number;
}

/** Frontend-only trip simulation. Swap for a WebSocket/GPS feed later. */
export function useSimulatedTrip({ route, seconds, totalMinutes, totalKm, initial = 0 }: TripOptions) {
  const [progress, setProgress] = useState(initial);
  const [updated, setUpdated] = useState(0);
  const done = progress >= 1;

  useEffect(() => {
    if (done) return;
    const id = setInterval(() => {
      setProgress((p) => {
        const traffic = p > 0.35 && p < 0.5 ? 0.5 : 1;
        return Math.min(1, p + (0.25 / seconds) * traffic);
      });
      setUpdated((u) => u + 1);
    }, 250);
    return () => clearInterval(id);
  }, [done, seconds]);

  const { travelled, remaining, current } = splitRoute(route, progress);
  const traffic = progress > 0.35 && progress < 0.5;
  return {
    progress,
    arrived: done,
    point: pointAtProgress(route, progress),
    travelled,
    remaining,
    current,
    traffic,
    tick: updated,
    etaMin: done ? 0 : Math.max(1, Math.ceil((1 - progress) * totalMinutes * (progress < 0.5 ? 1.1 : 1))),
    distanceKm: done ? 0 : Math.max(0.1, +((1 - progress) * totalKm).toFixed(1)),
    skip: () => setProgress(1),
    reset: () => setProgress(0),
  };
}
