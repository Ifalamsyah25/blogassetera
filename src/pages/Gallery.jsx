import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function Gallery() {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMedia = async () => {
    const { data, error } = await supabase
      .from("gallery")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) {
      setMedia(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMedia(); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Galeri Foto/Video</h1>
          <p className="text-gray-600">
            Kumpulan foto, screenshot, dan video dokumentasi selama pengerjaan proyek.
          </p>
        </div>
        <Link 
          to="/gallery/upload" 
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          Upload Media
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-500">Memuat galeri...</p>
        </div>
      ) : media.length === 0 ? (
        <div className="py-12 border-y border-gray-100 text-center">
          <p className="text-gray-500 text-lg">Belum ada dokumentasi.</p>
          <p className="text-sm text-gray-400 mt-2">
            Upload foto/video melalui halaman Buat Post atau langsung ke database.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {media.map((item) => (
            <div 
              key={item.id} 
              className="group flex flex-col gap-2"
            >
              {item.type === "video" ? (
                <div className="aspect-video bg-gray-900 flex items-center justify-center">
                  <video 
                    controls 
                    className="w-full h-full object-cover"
                    src={item.url}
                  >
                    Browser tidak mendukung video.
                  </video>
                </div>
              ) : (
                <div className="aspect-video overflow-hidden rounded-lg">
                  <img 
                    src={item.url} 
                    alt={item.title || "Gallery image"}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              <div className="pt-2">
                <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {item.title || "Tanpa judul"}
                </h3>
                {item.description && (
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {item.description}
                  </p>
                )}
                {item.created_at && (
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(item.created_at).toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "long",
                      day: "numeric"
                    })}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}