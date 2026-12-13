import { useEffect, useRef, useState } from "react";

export default function Video({ src, deferred = false }: { src: string; deferred?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(!deferred || !("IntersectionObserver" in window));

  useEffect(() => {
    if (ready || !video.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setReady(true);
    }, { rootMargin: "200px" });
    observer.observe(video.current);
    return () => observer.disconnect();
  }, [ready]);

  return <video ref={video} src={ready ? src : undefined} controls autoPlay muted loop playsInline />;
}
