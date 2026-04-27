import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function CreatePost() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [member, setMember] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  
  // Laporan Personal fields
  const [yesterdayTask, setYesterdayTask] = useState("");
  const [constraints, setConstraints] = useState("");
  const [tomorrowTask, setTomorrowTask] = useState("");

  // Dokumentasi Meeting fields
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingAgenda, setMeetingAgenda] = useState("");
  const [meetingResult, setMeetingResult] = useState("");

  const [categories, setCategories] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    const { data: cat } = await supabase.from("categories").select("*");
    const { data: mem } = await supabase.from("members").select("*");

    setCategories(cat || []);
    setMembers(mem || []);
  };

  useEffect(() => {
    fetchData(); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !content || !category) {
      alert("Semua field wajib diisi");
      return;
    }

    setLoading(true);

    // Build content with Laporan Personal format
    let fullContent = content;
    
    // If it's a Laporan Personal category, add the structured format
    const selectedCat = categories.find(c => c.id === category);
    if (selectedCat && selectedCat.name.toLowerCase().includes("laporan")) {
      fullContent = `
## Laporan Harian

### 📋 Task yang sudah dikerjakan kemarin
${yesterdayTask || "-"}

### ⚠️ Kendala Teknis/Non Teknis
${constraints || "Tidak ada"}

### 🎯 Task yang akan dikerjakan besok
${tomorrowTask || "-"}

---

## Detail Laporan
${content}
      `.trim();
    } else if (selectedCat && selectedCat.name.toLowerCase().includes("dokumentasi")) {
      fullContent = `
## Minutes of Meeting (MoM)

**📅 Tanggal/Waktu:** ${meetingDate || "-"}

### 📝 Agenda Meeting
${meetingAgenda || "-"}

### 💡 Hasil / Kesimpulan
${meetingResult || "-"}

---

## Catatan Tambahan
${content}
      `.trim();
    }

    if (imageUrl) {
      fullContent += `\n\n![Gambar](${imageUrl})`;
    }

    const { error } = await supabase.from("posts").insert([
      {
        title,
        content: fullContent,
        category_id: category,
        member_id: member || null
      }
    ]);

    setLoading(false);

    if (error) {
      alert("Error: " + error.message);
    } else {
      alert("Berhasil disimpan!");
      navigate("/");
    }
  };

  const selectedCat = categories.find(c => c.id === category);
  const isLaporanCategory = selectedCat?.name.toLowerCase().includes("laporan");
  const isDokumentasiCategory = selectedCat?.name.toLowerCase().includes("dokumentasi");

  return (
    <div className="py-4">
      <h1 className="text-2xl font-bold mb-6">Buat Post</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Judul Post *
          </label>
          <input
            className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Contoh: Laporan Daily Meeting - 26 April 2026"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Kategori *
          </label>
          <select
            className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Pilih Kategori</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Anggota (untuk Laporan Personal)
          </label>
          <select
            className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={member}
            onChange={(e) => setMember(e.target.value)}
          >
            <option value="">Pilih Anggota (opsional)</option>
            {members.map(m => (
              <option key={m.id} value={m.id}>
                {m.name} - {m.nim}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            URL Gambar (Opsional)
          </label>
          <input
            type="url"
            className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="https://example.com/image.jpg"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <p className="mt-1 text-xs text-gray-500">
            Masukkan URL gambar yang ingin ditampilkan pada detail laporan.
          </p>
        </div>

        {/* Laporan Personal Format */}
        {isLaporanCategory && (
          <div className="bg-blue-50 p-4 rounded-lg space-y-4 border border-blue-200">
            <h3 className="font-semibold text-blue-900">📝 Format Laporan Personal</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ✅ Task yang sudah dikerjakan kemarin
              </label>
              <textarea
                className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows="3"
                placeholder="Ceritakan secara detail teknis dan kronologisnya. Contoh: Membuat API endpoint untuk user menggunakan Express.js, referensi dari dokumentasi resmi..."
                value={yesterdayTask}
                onChange={(e) => setYesterdayTask(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ⚠️ Kendala Teknis/Non Teknis (jika ada)
              </label>
              <textarea
                className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows="2"
                placeholder="Jelaskan kendala yang dihadapi (opsional)"
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                🎯 Task yang akan dikerjakan besok
              </label>
              <textarea
                className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows="2"
                placeholder="Jelaskan rencana task untuk besok"
                value={tomorrowTask}
                onChange={(e) => setTomorrowTask(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Dokumentasi Meeting Format */}
        {isDokumentasiCategory && (
          <div className="bg-green-50 p-4 rounded-lg space-y-4 border border-green-200">
            <h3 className="font-semibold text-green-900">📝 Format Minutes of Meeting (MoM)</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                📅 Tanggal & Waktu Pelaksanaan
              </label>
              <input
                className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Contoh: Senin, 26 April 2026 / 10:00 - 11:00 WIB"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                📝 Agenda Meeting
              </label>
              <textarea
                className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows="2"
                placeholder="Topik atau agenda utama yang dibahas..."
                value={meetingAgenda}
                onChange={(e) => setMeetingAgenda(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                💡 Hasil / Kesimpulan
              </label>
              <textarea
                className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows="3"
                placeholder="Keputusan, task baru, atau kesimpulan dari meeting..."
                value={meetingResult}
                onChange={(e) => setMeetingResult(e.target.value)}
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Isi Post *
          </label>
          <textarea
            className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows="6"
            placeholder="Tuliskan isi laporan atau post..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Menyimpan..." : "Simpan Post"}
        </button>
      </form>
    </div>
  );
}