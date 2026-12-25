import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import AccountCard from "./components/AccountCard";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";

const TOPICS = [
  "Tất cả",
  "React",
  "JavaScript",
  "UI/UX",
  "Công nghệ",
  "Chia sẻ học tập",
];
const AVATAR_COLORS = ["#2563eb", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444"];

function getAvatarColor(name) {
  if (!name) return AVATAR_COLORS[0];
  const code = name.trim().charCodeAt(0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}

function mergeUniquePosts(currentPosts, incomingPosts) {
  const existingIds = new Set(currentPosts.map((post) => post.id));
  const uniqueIncoming = incomingPosts.filter(
    (post) => !existingIds.has(post.id)
  );
  return [...currentPosts, ...uniqueIncoming];
}

async function fetchApiPosts({ signal, setBusy, setError, setPosts }) {
  try {
    setBusy(true);
    setError("");
    const apiPosts = await getPosts(signal);
    setPosts((current) => mergeUniquePosts(current, apiPosts));
  } catch (err) {
    if (err.name !== "AbortError") {
      setError(err.message);
    }
  } finally {
    if (!signal.aborted) {
      setBusy(false);
    }
  }
}

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [currentUser, setCurrentUser] = useState({
    name: "Thu Ngân",
    bio: "Lớp Ứng dụng Web",
  });
  const [showForm, setShowForm] = useState(false);
  const [showFeed, setShowFeed] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloading, setReloading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const reloadControllerRef = useRef(null);

  console.log("Render App");

  useEffect(() => {
    const controller = new AbortController();
    fetchApiPosts({
      signal: controller.signal,
      setBusy: setLoading,
      setError,
      setPosts,
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    return () => {
      if (reloadControllerRef.current) {
        reloadControllerRef.current.abort();
      }
    };
  }, []);

  async function handleReloadPosts() {
    if (loading || reloading) return;
    const controller = new AbortController();
    reloadControllerRef.current = controller;
    await fetchApiPosts({
      signal: controller.signal,
      setBusy: setReloading,
      setError,
      setPosts,
    });
    if (reloadControllerRef.current === controller) {
      reloadControllerRef.current = null;
    }
  }

  async function handleAddPost(newPostData) {
    try {
      setSending(true);
      setSendError("");
      await sendPost(newPostData);

      const now = new Date();
      const formattedTime = now.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });

      const localPost = {
        id: `local-${Date.now()}`,
        author: newPostData.author,
        topic: newPostData.topic,
        visibility: newPostData.visibility || "public",
        time: formattedTime,
        content: newPostData.content,
        image: newPostData.image || "",
        likes: 0,
        liked: false,
        saved: false,
        reposts: 0,
        comments: [],
      };

      // Thêm bài viết mới lên đầu danh sách theo nguyên tắc bất biến
      setPosts((current) => [localPost, ...current]);
      setShowForm(false);
      setShowFeed(true);
      handleResetFilters();
      return true;
    } catch (err) {
      setSendError(err.message);
      return false;
    } finally {
      setSending(false);
    }
  }

  function handleLike(id) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post
      )
    );
  }

  function handleToggleSave(id) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id ? { ...post, saved: !post.saved } : post
      )
    );
  }

  function handleDeletePost(id) {
    const ok = window.confirm("Bạn có chắc muốn xóa bài viết này?");
    if (!ok) return;
    setPosts((prev) => prev.filter((post) => post.id !== id));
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
          : post
      )
    );
  }

  function handleRepost(targetPost) {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const repostItem = {
      id: `local-${Date.now()}`,
      author: targetPost.author,
      repostedBy: currentUser ? currentUser.name : "Khách",
      topic: targetPost.topic,
      visibility: "public",
      time: formattedTime,
      content: targetPost.content,
      image: targetPost.image || "",
      likes: 0,
      liked: false,
      saved: false,
      reposts: 0,
      comments: [],
    };

    setPosts((prev) => [
      repostItem,
      ...prev.map((post) =>
        post.id === targetPost.id
          ? { ...post, reposts: (post.reposts || 0) + 1 }
          : post
      ),
    ]);

    alert("Đã đăng lại bài viết lên bảng tin!");
  }

  function handleResetFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSavedOnly(false);
    setSortBy("newest");
    setSearchText("");
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  // Lọc bài viết theo chủ đề, bài đã thích, bài đã lưu và từ khóa tìm kiếm
  const keyword = searchText.trim().toLowerCase();
  const filteredPosts = posts.filter((post) => {
    const matchTopic =
      selectedTopic === "Tất cả" || post.topic === selectedTopic;
    const matchLiked = !likedOnly || post.liked;
    const matchSaved = !savedOnly || post.saved;
    const matchSearch =
      !keyword ||
      post.author.toLowerCase().includes(keyword) ||
      post.content.toLowerCase().includes(keyword);
    return matchTopic && matchLiked && matchSaved && matchSearch;
  });

  // Sắp xếp trên bản sao của mảng để giữ nguyên dữ liệu gốc
  const displayedPosts =
    sortBy === "mostLiked"
      ? [...filteredPosts].sort((a, b) => b.likes - a.likes)
      : filteredPosts;

  const hasActiveFilter =
    selectedTopic !== "Tất cả" ||
    likedOnly ||
    savedOnly ||
    sortBy !== "newest" ||
    searchText.trim() !== "";

  // Tìm bài viết nhiều lượt thích nhất để highlight
  const topPost =
    posts.length > 0
      ? posts.reduce((best, post) => (post.likes > best.likes ? post : best), posts[0])
      : null;

  // Tính các chỉ số thống kê cho khung bên trái
  const totalLikes = posts.reduce((sum, post) => sum + post.likes, 0);
  const totalComments = posts.reduce(
    (sum, post) => sum + (post.comments ? post.comments.length : 0),
    0
  );
  const totalSaved = posts.filter((post) => post.saved).length;
  const apiPostCount = posts.filter((post) =>
    String(post.id).startsWith("api-")
  ).length;
  const localPostCount = posts.length - apiPostCount;
  const myPostCount = currentUser
    ? posts.filter(
        (post) =>
          post.author.toLowerCase() === currentUser.name.toLowerCase()
      ).length
    : 0;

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
        currentUser={currentUser}
      />

      <div className="page-layout">
        {/* Cột trái: Tài khoản, Chủ đề và Thống kê */}
        <aside className="sidebar sidebar-left">
          <AccountCard
            currentUser={currentUser}
            myPostCount={myPostCount}
            onLogin={(userData) => setCurrentUser(userData)}
            onUpdateProfile={(userData) => setCurrentUser(userData)}
            onLogout={() => setCurrentUser(null)}
          />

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
              <div className="stat-box stat-likes">
                <strong>{totalLikes}</strong>
                <span>Lượt thích</span>
              </div>
              <div className="stat-box">
                <strong>{totalComments}</strong>
                <span>Bình luận</span>
              </div>
              <div className="stat-box stat-saved">
                <strong>{totalSaved}</strong>
                <span>Đã lưu</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Cột giữa: Ẩn/hiện Form, Bộ lọc nổi bật & Bảng tin */}
        <main className="feed-main">
          <div className="create-post-toggle-bar">
            <button
              type="button"
              className={showForm ? "toggle-form-btn active" : "toggle-form-btn"}
              onClick={() => {
                setShowForm((v) => !v);
                setSendError("");
              }}
            >
              {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
            </button>
          </div>

          {showForm && (
            <div className="form-feedback-stack">
              {sending && (
                <p className="api-status api-loading" role="status">
                  Đang gửi bài viết...
                </p>
              )}
              {sendError && (
                <p className="api-status api-error" role="alert">
                  {sendError}
                </p>
              )}
              <CreatePostForm
                key={currentUser ? currentUser.name : "guest"}
                defaultAuthor={currentUser ? currentUser.name : ""}
                onAddPost={handleAddPost}
                sending={sending}
              />
            </div>
          )}

          <div className="filter-bar-card">
            <div className="filter-bar-row">
              <div className="filter-topic-group">
                <label htmlFor="topic-filter">Chủ đề:</label>
                <select
                  id="topic-filter"
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                >
                  {TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-topic-group">
                <label htmlFor="sort-filter">Sắp xếp:</label>
                <select
                  id="sort-filter"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Mới nhất</option>
                  <option value="mostLiked">Nhiều lượt thích</option>
                </select>
              </div>
            </div>

            <div className="filter-toggle-pills">
              <label
                className={
                  likedOnly ? "filter-pill-check active-like" : "filter-pill-check"
                }
              >
                <input
                  type="checkbox"
                  checked={likedOnly}
                  onChange={(e) => setLikedOnly(e.target.checked)}
                />
                ❤️ Chỉ xem bài đã thích
              </label>

              <label
                className={
                  savedOnly ? "filter-pill-check active-save" : "filter-pill-check"
                }
              >
                <input
                  type="checkbox"
                  checked={savedOnly}
                  onChange={(e) => setSavedOnly(e.target.checked)}
                />
                🔖 Chỉ xem bài đã lưu
              </label>
            </div>

            <div className="filter-bar-meta">
              <div className="filter-meta-badges">
                <span className="filter-counter">
                  Đang hiển thị {displayedPosts.length}/{posts.length} bài viết
                </span>
                {(localPostCount > 0 || apiPostCount > 0) && (
                  <div className="post-source-summary">
                    {localPostCount > 0 && (
                      <span className="source-badge source-local">
                        Bài cục bộ: {localPostCount}
                      </span>
                    )}
                    {apiPostCount > 0 && (
                      <span className="source-badge source-api">
                        Bài từ API: {apiPostCount}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="filter-bar-actions">
                {hasActiveFilter && (
                  <button
                    type="button"
                    className="clear-filter-btn"
                    onClick={handleResetFilters}
                  >
                    Xóa bộ lọc
                  </button>
                )}
                <button
                  type="button"
                  className="reload-api-btn"
                  onClick={handleReloadPosts}
                  disabled={loading || reloading}
                >
                  {reloading ? "Đang tải lại..." : "Tải lại từ API"}
                </button>
                <button
                  type="button"
                  className="toggle-feed-btn"
                  onClick={() => setShowFeed((prev) => !prev)}
                >
                  {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
                </button>
              </div>
            </div>
          </div>

          {loading && (
            <p className="api-status api-loading" role="status">
              Đang tải bài viết từ API...
            </p>
          )}
          {reloading && !loading && (
            <p className="api-status api-loading" role="status">
              Đang tải lại bài viết từ API...
            </p>
          )}
          {error && (
            <p className="api-status api-error" role="alert">
              {error}. Đang dùng dữ liệu mẫu.
            </p>
          )}

          {showFeed && (
            <NewsFeed
              posts={displayedPosts}
              topPostId={topPost && topPost.likes > 0 ? topPost.id : null}
              currentUserName={currentUser ? currentUser.name : "Bạn"}
              onLike={handleLike}
              onAddComment={handleAddComment}
              onRepost={handleRepost}
              onToggleSave={handleToggleSave}
              onDelete={handleDeletePost}
            />
          )}
        </main>

        {/* Cột phải: Bài viết nổi bật & Thành viên hoạt động */}
        <aside className="sidebar sidebar-right">
          {topPost && topPost.likes > 0 && (
            <div className="sidebar-card top-post-card">
              <div className="top-post-title">
                <span>🔥 Bài viết nổi bật</span>
                <span className="top-post-likes">♥ {topPost.likes}</span>
              </div>
              <p className="top-post-author">{topPost.author}</p>
              <p className="top-post-snippet">
                {topPost.content.length > 85
                  ? topPost.content.slice(0, 85) + "..."
                  : topPost.content}
              </p>
            </div>
          )}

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
