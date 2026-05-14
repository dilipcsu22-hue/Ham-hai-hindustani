import { useState, useCallback } from "react";

const TOKEN_KEY = "hhh_token";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function useUpload() {
  const [progress, setProgress]   = useState(0);   // 0-100
  const [uploading, setUploading] = useState(false);
  const [error, setError]         = useState(null);

  const upload = useCallback(async (type, formData, onSuccess) => {
    setUploading(true);
    setError(null);
    setProgress(10);
    try {
      const endpoint = type === "pdf" ? "upload/pdf" : "upload/video";
      setProgress(30);
      const res = await fetch(`${API}/content/${endpoint}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}` },
        body: formData,
      });
      setProgress(90);
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setProgress(100);
      setTimeout(() => { setProgress(0); setUploading(false); onSuccess?.(data); }, 600);
    } catch (err) {
      setError(err.message);
      setProgress(0);
      setUploading(false);
    }
  }, []);

  return { upload, progress, uploading, error };
}
