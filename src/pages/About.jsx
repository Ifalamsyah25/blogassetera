import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function About() {
  const [members, setMembers] = useState([]);

  const fetchMembers = async () => {
    const { data } = await supabase
      .from("members")
      .select("*")
      .order("name");
    setMembers(data || []);
  };

  useEffect(() => {
    fetchMembers(); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tentang Kami</h1>
      
      {/* Deskripsi Blog */}
      <section className="py-4 border-b border-gray-100">
        <p className="text-gray-700 leading-relaxed">
          Blog ini merupakan salah satu log untuk{" "}
          <a 
            href="https://uai.ac.id/fst/informatika" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline font-medium"
          >
            Mata Kuliah Proyek Perangkat Lunak Informatika Universitas Al Azhar Indonesia
          </a>{" "}
          semester genap 2025/2026.
        </p>
        <p className="text-gray-700 leading-relaxed mt-4">
          Blog ini digunakan sebagai media dokumentasi proses pengembangan proyek perangkat lunaker, 
          termasuk laporan daily meeting, progress tugas, dan galeri dokumentasi selama pengerjaan proyek.
        </p>
      </section>

      {/* Nama Tim */}
      <section className="py-4 border-b border-gray-100">
        <h2 className="text-xl font-semibold mb-3">Nama Tim</h2>
        <p className="text-gray-700">
          <strong>Kelompok 7 : Assetera</strong> — Nama ini berasal dari gabungan kata "Asset" dan "Era" yang melambangkan 
          kami sebagai tim yang mengelola aset digital di era modern. Kami berkomitmen untuk menghasilkan 
          karya terbaik dalam setiap tahap pengembangan proyek.
        </p>
      </section>

      {/* Anggota Tim */}
      <section className="py-4">
        <h2 className="text-xl font-semibold mb-4">Anggota Tim</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {members.map((member) => (
            <div 
              key={member.id} 
              className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                {member.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{member.name}</h3>
                <p className="text-gray-600">NIM: {member.nim}</p>
                {member.role && (
                  <p className="text-sm text-blue-600">{member.role}</p>
                )}
              </div>
            </div>
          ))}
        </div>
        {members.length === 0 && (
          <p className="text-gray-500 text-center py-4">
            Data anggota tim belum tersedia.
          </p>
        )}
      </section>
    </div>
  );
}