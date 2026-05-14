import { useState, useCallback } from "react";

const TOKEN_KEY = "hhh_token";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const authFetch = (url, opts = {}) =>
  fetch(url, {
    ...opts,
    headers: {
      ...opts.headers,
      Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
    },
  }).then(async r => {
    const d = await r.json();
    if (!d.success) throw new Error(d.message || "Something went wrong");
    return d;
  });

export default function useContent() {
  const [content,  setContent]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);
  const [pagination, setPagination] = useState(null);

  const fetchContent = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const qs  = new URLSearchParams(params).toString();
      const res = await authFetch(`${API}/content?${qs}`);
      setContent(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const togglePublic = useCallback(async (id) => {
    const res = await authFetch(`${API}/content/${id}/toggle-public`, { method:"PATCH" });
    setContent(prev => prev.map(c => c._id === id ? { ...c, isPublic:res.isPublic } : c));
    return res;
  }, []);

  const deleteItem = useCallback(async (id) => {
    await authFetch(`${API}/content/${id}`, { method:"DELETE" });
    setContent(prev => prev.filter(c => c._id !== id));
  }, []);

  const download = useCallback(async (id) => {
    const res = await authFetch(`${API}/content/${id}/download`, { method:"POST" });
    return res.url;
  }, []);

  return { content, loading, error, pagination, fetchContent, togglePublic, deleteItem, download };
}
