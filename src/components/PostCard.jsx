import { Link } from "react-router-dom";

export default function PostCard({ post }) {
  // Parse Laporan Personal content
  const parseLaporanContent = (content) => {
    if (!content) return null;
    
    const yesterdayMatch = content.match(/### 📋 Task yang sudah dikerjakan yesterday(.+?)(?=###|---)/s);
    const constraintsMatch = content.match(/### ⚠️ Kendala Teknis.+?(.+?)(?=###|---)/s);
    const tomorrowMatch = content.match(/### 🎯 Task yang akan dikerjakan besok(.+?)(?=###|---)/s);
    const detailMatch = content.match(/## Detail Laporan(.+)/s);
    
    if (yesterdayMatch || constraintsMatch || tomorrowMatch) {
      return {
        yesterday: yesterdayMatch ? yesterdayMatch[1].trim() : null,
        constraints: constraintsMatch ? constraintsMatch[1].trim() : null,
        tomorrow: tomorrowMatch ? tomorrowMatch[1].trim() : null,
        detail: detailMatch ? detailMatch[1].trim() : null,
      };
    }
    return null;
  };

  const laporan = parseLaporanContent(post.content);
  const isLaporan = laporan !== null;

  return (
    <Link to={`/posts/${post.id}`} className="block group">
      <div className="py-6 px-4 border-b border-gray-200 mb-2 last:border-b-0 hover:bg-gray-50/80 transition-colors duration-300 rounded-2xl group">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-1">
          <h2 className="text-xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors">{post.title}</h2>
          <span className="text-xs text-gray-400 font-medium">
            {new Date(post.created_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric"
            })}
          </span>
        </div>

      {/* Category & Member */}
      <div className="flex items-center gap-3 mb-3">
        {post.categories && (
          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
            {post.categories.name}
          </span>
        )}
        {post.members && (
          <span className="text-sm text-gray-600">
            👤 {post.members.name} - {post.members.nim}
          </span>
        )}
      </div>

      {/* Laporan Personal Format */}
      {isLaporan && (
        <div className="pl-4 border-l-2 border-blue-200 mb-4 text-sm">
          {laporan.yesterday && (
            <div className="mb-2">
              <span className="font-semibold text-green-700">✅ Kemarin:</span>
              <p className="text-gray-700 mt-1">{laporan.yesterday}</p>
            </div>
          )}
          {laporan.constraints && (
            <div className="mb-2">
              <span className="font-semibold text-red-700">⚠️ Kendala:</span>
              <p className="text-gray-700 mt-1">{laporan.constraints}</p>
            </div>
          )}
          {laporan.tomorrow && (
            <div>
              <span className="font-semibold text-blue-700">🎯 Besok:</span>
              <p className="text-gray-700 mt-1">{laporan.tomorrow}</p>
            </div>
          )}
        </div>
      )}

      {/* Regular Content */}
      <pre className="mt-2 whitespace-pre-wrap text-gray-700 text-sm">
        {isLaporan ? laporan.detail : post.content}
      </pre>
    </div>
    </Link>
  );
}