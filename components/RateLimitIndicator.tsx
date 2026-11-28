"use client";
import { useEffect, useRef, useState } from "react";
import { refreshRateLimit } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { useRateLimit } from "@/lib/rateLimit";

function clock(totalSeconds: number) {
  const s = Math.max(0, totalSeconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function RateLimitIndicator() {
  const rate = useRateLimit();
  const [now, setNow] = useState(0); // 0 until the browser takes over
  const refreshedFor = useRef<number | null>(null);

  useEffect(() => {
    refreshRateLimit();
  }, []);

  // the clock only starts in the browser, never during prerender
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  // once the window has reset, fetch the fresh quota (once per window)
  useEffect(() => {
    if (
      rate &&
      now > 0 &&
      now >= rate.reset * 1000 &&
      refreshedFor.current !== rate.reset
    ) {
      refreshedFor.current = rate.reset;
      refreshRateLimit();
    }
  }, [rate, now]);

  if (!rate || now === 0) return <span />;

  const secondsLeft = Math.ceil(rate.reset - now / 1000);
  const low = rate.remaining <= Math.max(5, rate.limit * 0.1);

  return (
    <span className={low ? "text-red-600" : "text-gray-500"}>
      API quota: <strong>{formatNumber(rate.remaining)}</strong> /{" "}
      {formatNumber(rate.limit)} left · resets in {clock(secondsLeft)}
    </span>
  );
}
