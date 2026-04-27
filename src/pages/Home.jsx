import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import PostCard from "../components/PostCard";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [members, setMembers] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch posts
    const { data: postsData } = await supabase
      .from("posts")
      .select(`
        *,
        categories!fk_category(name),
        members!fk_member(name, nim)
      `)
      .order("created_at", { ascending: false });

    // Fetch categories
    const { data: categoriesData } = await supabase
      .from("categories")
      .select("*")
      .order("name");

    // Fetch members
    const { data: membersData } = await supabase
      .from("members")
      .select("*")
      .order("name");

    setPosts(postsData || []);
    setCategories(categoriesData || []);
    setMembers(membersData || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData(); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  // Filter posts based on selected category/member
  const filteredPosts = posts.filter(post => {
    if (selectedCategory && post.categories?.id !== selectedCategory) {
      return false;
    }
    if (selectedMember && post.members?.id !== selectedMember) {
      return false;
    }
    return true;
  });

  const clearFilters = () => {
    setSelectedCategory(null);
    setSelectedMember(null);
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Main Content */}
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-4">Beranda</h1>
        
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-500 font-medium">Memuat post...</span>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="py-20 border border-gray-100 rounded-2xl bg-gray-50/50 text-center flex flex-col items-center justify-center">
            <div className="text-5xl mb-4 animate-bounce">📝</div>
            <p className="text-gray-500 mb-4 text-lg">Belum ada post untuk kategori ini.</p>
            <Link to="/create" className="inline-flex items-center justify-center bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
              Buat Post Pertama
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPosts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      {/* Sidebar */}
      <aside className="w-full md:w-80 shrink-0">
        <div className="sticky top-24 py-2 md:border-l md:border-gray-100 md:pl-8">
          {/* Kategori Posting */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4 pb-2 border-b">
              Kategori Posting
            </h3>
            <ul className="space-y-3">
              <li>
                <button
                  onClick={clearFilters}
                  className={`w-full text-left px-2 py-1.5 rounded transition-colors ${
                    !selectedCategory && !selectedMember
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Semua Post
                </button>
              </li>

              {/* Dokumentasi Meeting Category */}
              {categories.filter(c => !c.name.toLowerCase().includes("laporan")).map(cat => (
                <li key={cat.id}>
                  <button
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setSelectedMember(null);
                    }}
                    className={`w-full text-left px-2 py-1.5 rounded transition-colors ${
                      selectedCategory === cat.id && !selectedMember
                        ? "bg-blue-50 text-blue-700 font-semibold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}

              {/* Laporan Personal Category with Sub-categories (Members) */}
              {categories.filter(c => c.name.toLowerCase().includes("laporan")).map(cat => (
                <li key={cat.id} className="space-y-2">
                  <button
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setSelectedMember(null);
                    }}
                    className={`w-full text-left px-2 py-1.5 rounded transition-colors ${
                      selectedCategory === cat.id && !selectedMember
                        ? "bg-blue-50 text-blue-700 font-semibold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {cat.name}
                  </button>
                  
                  {/* Members as Sub-categories */}
                  <ul className="pl-4 mt-2 space-y-1.5 border-l-2 border-gray-100 ml-3">
                    {members.map(member => (
                      <li key={member.id} className="relative group">
                        {selectedMember === member.id && (
                          <span className="absolute -left-[18px] top-1/2 -translate-y-1/2 w-2 h-2 bg-blue-500 rounded-full"></span>
                        )}
                        <button
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            setSelectedMember(member.id);
                          }}
                          className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-all duration-200 ${
                            selectedMember === member.id
                              ? "text-blue-700 font-semibold bg-blue-50/80 translate-x-1"
                              : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 hover:translate-x-1"
                          }`}
                        >
                          <div className="flex flex-col">
                            <span>{member.name}</span>
                            <span className="text-xs opacity-60 font-normal">{member.nim}</span>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>

          {/* Dokumentasi Daily Meeting */}
          <div className="mt-6 pt-4 border-t">
            <h3 className="font-semibold text-gray-900 mb-3 pb-2 border-b">
              Dokumentasi
            </h3>
            <Link
              to="/gallery"
              className="group flex items-center justify-between w-full px-3 py-2 text-gray-700 bg-gray-50 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition-all duration-300 font-medium border border-gray-100 hover:border-blue-100"
            >
              <span>Galeri Foto/Video</span>
              <span className="transform group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}