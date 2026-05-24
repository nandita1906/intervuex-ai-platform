import { useEffect, useState } from "react";

export function AIAvatar({ currentQuestion }: any) {
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentQuestion) return;

    setLoading(true);

    fetch("http://localhost:8001/generate-avatar-video", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: currentQuestion }),
    })
      .then((res) => res.json())
      .then((data) => {
        setVideoUrl(data?.result_url);
      })
      .catch(() => {
        setVideoUrl("");
      })
      .finally(() => {
        setLoading(false);
      });

  }, [currentQuestion]);

  return (
    <div className="w-full h-full flex items-center justify-center relative">

      {loading && (
        <div className="absolute text-white/70 animate-pulse">
          AI is thinking...
        </div>
      )}

      {videoUrl ? (
        <video
          src={videoUrl}
          autoPlay
          loop
          muted
          className="rounded-xl shadow-xl border border-white/10"
        />
      ) : (
        !loading && <p className="text-white/40">AI ready</p>
      )}
    </div>
  );
}