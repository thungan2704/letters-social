import { useEffect, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";

const TOPICS = ["Tất cả", "React", "JavaScript", "UI/UX", "Chia sẻ học tập"];
const AVATAR_COLORS = ["#2563eb", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444"];

function getAvatarColor(name) {
  if (!name) return AVATAR_COLORS[0];
  const code = name.trim().charCodeAt(0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [searchText, setSearchText] = useState("");

  console.log("Render App");

  function handleAddPost(newPostData) {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newPost = {
      id: Date.now(),
      author: newPostData.author,
      topic: newPostData.topic,
      visibility: newPostData.visibility || "public",
      time: formattedTime,
      content: newPostData.content,
      image: newPostData.image || "",
      likes: 0,
      isLiked: false,
      comments: [],
    };

    // Thêm bài viết mới lên đầu danh sách theo nguyên tắc bất biến
    setPosts((prev) => [newPost, ...prev]);
  }

  function handleLike(id) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;
        const nextLiked = !post.isLiked;
        return {
          ...post,
          isLiked: nextLiked,
          likes: nextLiked ? post.likes + 1 : Math.max(0, post.likes - 1),
        };
      }),
    );
  }

  function handleAddComment(postId, commentData) {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newComment = {
      id: Date.now(),
      author: commentData.author,
      content: commentData.content,
      time: formattedTime,
    };

    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments: [...(post.comments || []), newComment] }
          : post,
      ),
    );
  }

  function handleRepost(targetPost) {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const repostItem = {
      id: Date.now(),
      author: targetPost.author,
      repostedBy: "Bạn",
      topic: targetPost.topic,
      visibility: "public",
      time: formattedTime,
      content: targetPost.content,
      image: targetPost.image || "",
      likes: 0,
      isLiked: false,
      reposts: 0,
      comments: [],
    };

    setPosts((prev) => [
      repostItem,
      ...prev.map((post) =>
        post.id === targetPost.id
          ? { ...post, reposts: (post.reposts || 0) + 1 }
          : post,
      ),
    ]);

    alert("Đã đăng lại bài viết lên bảng tin!");
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  // Lọc bài viết theo chủ đề và từ khóa tìm kiếm
  const keyword = searchText.trim().toLowerCase();
  const filteredPosts = posts.filter((post) => {
    const matchTopic =
      selectedTopic === "Tất cả" || post.topic === selectedTopic;
    const matchSearch =
      !keyword ||
      post.author.toLowerCase().includes(keyword) ||
      post.content.toLowerCase().includes(keyword);
    return matchTopic && matchSearch;
  });

  // Tính tổng lượt thích và tổng bình luận cho khung thống kê
  const totalLikes = posts.reduce((sum, post) => sum + post.likes, 0);
  const totalComments = posts.reduce(
    (sum, post) => sum + (post.comments ? post.comments.length : 0),
    0,
  );

  // Lấy danh sách thành viên hoạt động không trùng tên
  const activeMembers = [];
  posts.forEach((post) => {
    if (!activeMembers.some((member) => member.name === post.author)) {
      const count = posts.filter((p) => p.author === post.author).length;
      activeMembers.push({ name: post.author, count });
    }
  });

  return (
    <>
      <Header
        searchText={searchText}
        onSearchChange={setSearchText}
        totalPosts={posts.length}
      />

      <div className="page-layout">
        {/* Cột trái: Chủ đề và Thống kê */}
        <aside className="sidebar sidebar-left">
          <div className="sidebar-card">
            <h3>Khám phá chủ đề</h3>
            <ul className="topic-list">
              {TOPICS.map((topic) => {
                const count =
                  topic === "Tất cả"
                    ? posts.length
                    : posts.filter((p) => p.topic === topic).length;
                return (
                  <li key={topic}>
                    <button
                      type="button"
                      className={
                        selectedTopic === topic
                          ? "topic-nav-btn active"
                          : "topic-nav-btn"
                      }
                      onClick={() => setSelectedTopic(topic)}
                    >
                      <span>{topic}</span>
                      <span className="topic-count">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="sidebar-card">
            <h3>Thống kê lớp học</h3>
            <div className="stats-grid">
              <div className="stat-box">
                <strong>{posts.length}</strong>
                <span>Bài viết</span>
              </div>
              <div className="stat-box">
                <strong>{totalLikes}</strong>
                <span>Lượt thích</span>
              </div>
              <div className="stat-box">
                <strong>{totalComments}</strong>
                <span>Bình luận</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Cột giữa: Tạo bài viết & Bảng tin */}
        <main className="feed-main">
          <CreatePostForm onAddPost={handleAddPost} />

          <div className="feed-controls">
            <span className="feed-controls-label">
              {selectedTopic === "Tất cả"
                ? "Dòng thời gian lớp học"
                : `Chủ đề: ${selectedTopic}`}
            </span>
            <button
              type="button"
              className="toggle-feed-btn"
              onClick={() => setShowFeed((prev) => !prev)}
            >
              {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
            </button>
          </div>

          {showFeed && (
            <NewsFeed
              posts={filteredPosts}
              onLike={handleLike}
              onAddComment={handleAddComment}
              onRepost={handleRepost}
            />
          )}
        </main>

        {/* Cột phải: Thành viên hoạt động & Ghi chú */}
        <aside className="sidebar sidebar-right">
          <div className="sidebar-card">
            <h3>Thành viên hoạt động</h3>
            <ul className="member-list">
              {activeMembers.slice(0, 6).map((member) => (
                <li key={member.name} className="member-item">
                  <div
                    className="member-avatar"
                    style={{ backgroundColor: getAvatarColor(member.name) }}
                  >
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="member-info">
                    <strong>{member.name}</strong>
                    <span>{member.count} bài viết</span>
                  </div>
                  <span className="online-dot" title="Đang hoạt động" />
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <Footer />
    </>
  );
}

export default App;
