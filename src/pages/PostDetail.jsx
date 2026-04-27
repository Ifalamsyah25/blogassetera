import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function PostDetail() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("posts")
        .select(`
          *,
          categories!fk_category(name),
          members!fk_member(name, nim)
        `)
        .eq("id", id)
        .single();

      if (error) {
        setError(error.message);
      } else {
        setPost(data);
      }
      setLoading(false);
    };

    fetchPost();
  }, [id]);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <p className="text-gray-600">Memuat detail post...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="py-20 text-center">
        <p className="text-red-600 mb-4">Terjadi kesalahan: {error || "Post tidak ditemukan."}</p>
        <Link to="/" className="text-blue-600 hover:underline">Kembali ke Beranda</Link>
      </div>
    );
  }

  const imageMatches = post.content.match(/!\[[^\]]*\]\(([^)]+)\)/g) || [];
  const imageUrls = imageMatches.map(match => {
    const urlMatch = match.match(/!\[[^\]]*\]\(([^)]+)\)/);
    return urlMatch ? urlMatch[1] : null;
  }).filter(Boolean);
  const contentWithoutImages = post.content.replace(/!\[[^\]]*\]\(([^)]+)\)/g, "").trim();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{post.title}</h1>
          <div className="mt-2 flex flex-wrap gap-3 items-center text-sm text-gray-500">
            <span>{new Date(post.created_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric"
            })}</span>
            {post.categories && (
              <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-700">{post.categories.name}</span>
            )}
            {post.members && (
              <span className="text-gray-600">{post.members.name} - {post.members.nim}</span>
            )}
          </div>
        </div>
        <Link to="/" className="text-blue-600 hover:underline">Kembali ke Beranda</Link>
      </div>

      {imageUrls.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {imageUrls.map((url, index) => (
            <img
              key={index}
              src={url}
              alt={`Laporan image ${index + 1}`}
              className="w-full rounded-2xl border border-gray-200 object-cover max-h-96"
            />
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <pre className="whitespace-pre-wrap text-gray-700">{contentWithoutImages}</pre>
      </div>
    </div>
  );
}
