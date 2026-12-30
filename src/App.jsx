import { useEffect, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import AccountCard from "./components/AccountCard";
import Footer from "./components/Footer";
import MapView from "./components/MapView";
import UserAvatar from "./components/UserAvatar";
import "./App.css";
import { initialPosts } from "./data/posts";
import { DEFAULT_ADDRESS, DEFAULT_LOCATION } from "./data/location";

const TOPICS = [
  "Tất cả",
  "React",
  "JavaScript",
  "UI/UX",
  "Công nghệ",
  "Chia sẻ học tập",
];
const MAX_ACTIVE_MEMBERS = 4;

function summarizePosts(posts, currentUser, limit = MAX_ACTIVE_MEMBERS) {
  const countsByAuthor = new Map();
  const topicCounts = new Map();
  let topPost = null;
  let totalLikes = 0;
  let totalComments = 0;
  let totalSaved = 0;

  for (const post of posts) {
    if (!topPost || post.likes > topPost.likes) {
      topPost = post;
    }
    totalLikes += post.likes;
    totalComments += post.comments ? post.comments.length : 0;
    if (post.saved) totalSaved += 1;

    if (post.topic) {
      topicCounts.set(post.topic, (topicCounts.get(post.topic) || 0) + 1);
    }

    const displayName = post.author?.trim();
    if (!displayName) continue;
    const key = displayName.toLowerCase();
    const existing = countsByAuthor.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      countsByAuthor.set(key, { name: displayName, count: 1 });
    }
  }

  const currentName = currentUser?.name?.trim();
  const currentKey = currentName ? currentName.toLowerCase() : "";
  const myEntry = currentKey ? countsByAuthor.get(currentKey) : null;
  const myPostCount = myEntry ? myEntry.count : 0;

  const activeMembers = [];
  if (currentName) {
    activeMembers.push({
      name: currentName,
      count: myPostCount,
      isCurrentUser: true,
    });
  }

  for (const [key, member] of countsByAuthor.entries()) {
    if (activeMembers.length >= limit) break;
    if (key !== currentKey) {
      activeMembers.push({ ...member, isCurrentUser: false });
    }
  }

  return {
    topPost,
    totalLikes,
    totalComments,
    totalSaved,
    myPostCount,
    topicCounts,
    activeMembers,
  };
}

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [currentUser, setCurrentUser] = useState({
    name: "Thu Ngân",
    bio: "Lớp Ứng dụng Web",
  });
  const [showForm, setShowForm] = useState(false);
  const [showFeed, setShowFeed] = useState(true);
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [postLocation, setPostLocation] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [searchText, setSearchText] = useState("");

  console.log("Render App");

  function handleAddPost(newPostData) {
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
      ...(newPostData.location ? { location: newPostData.location } : {}),
      likes: 0,
      liked: false,
      saved: false,
      reposts: 0,
      comments: [],
    };

    // Thêm bài viết mới lên đầu danh sách theo nguyên tắc bất biến
    setPosts((current) => [localPost, ...current]);
    setPostLocation(null);
    setShowForm(false);
    setShowFeed(true);
    handleResetFilters();
    return true;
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
      ...(targetPost.location ? { location: targetPost.location } : {}),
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

  function handleMapLocationChange(nextLoc) {
    if (!nextLoc) return;
    setSelectedLocation({
      lng: nextLoc.lng,
      lat: nextLoc.lat,
      address: nextLoc.address || "",
      loadingAddress: Boolean(nextLoc.loadingAddress),
    });
  }

  function handlePinDefaultLocation() {
    setSelectedLocation({
      lng: DEFAULT_LOCATION[0],
      lat: DEFAULT_LOCATION[1],
      address: DEFAULT_ADDRESS,
      loadingAddress: false,
    });
  }

  function handleUseSelectedLocation() {
    if (!selectedLocation || selectedLocation.loadingAddress) return;
    setPostLocation({
      lng: selectedLocation.lng,
      lat: selectedLocation.lat,
      address: selectedLocation.address ? selectedLocation.address.trim() : "",
    });
    setShowForm(true);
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

  // Tổng hợp thống kê, bài nổi bật, chủ đề và tối đa 4 thành viên trong một lần duyệt
  const {
    topPost,
    totalLikes,
    totalComments,
    totalSaved,
    myPostCount,
    topicCounts,
    activeMembers,
  } = summarizePosts(posts, currentUser, MAX_ACTIVE_MEMBERS);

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
                  topic === "Tất cả" ? posts.length : topicCounts.get(topic) || 0;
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
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
            </button>
          </div>

          {showForm && (
            <CreatePostForm
              key={currentUser ? currentUser.name : "guest"}
              defaultAuthor={currentUser ? currentUser.name : ""}
              postLocation={postLocation}
              onClearLocation={() => setPostLocation(null)}
              onChangeLocationAddress={(address) =>
                setPostLocation((prev) => (prev ? { ...prev, address } : prev))
              }
              onAddPost={handleAddPost}
            />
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
                  className="toggle-feed-btn"
                  onClick={() => setShowFeed((prev) => !prev)}
                >
                  {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
                </button>
                <button
                  type="button"
                  className={showMap ? "toggle-map-btn active" : "toggle-map-btn"}
                  onClick={() => {
                    setShowMap((v) => {
                      if (v) setSelectedLocation(null);
                      return !v;
                    });
                  }}
                >
                  {showMap ? "Ẩn bản đồ" : "Hiện bản đồ"}
                </button>
              </div>
            </div>
          </div>

          {showMap && (
            <section className="map-panel">
              <h2>Bản đồ cộng đồng Letters Social</h2>
              <MapView onLocationChange={handleMapLocationChange} />
              {selectedLocation ? (
                <div className="map-selection-panel">
                  <div className="map-selection-bar">
                    <p className="map-coords-text">
                      📍{" "}
                      {selectedLocation.loadingAddress
                        ? "Đang xác định địa chỉ chi tiết..."
                        : selectedLocation.address ||
                          `${selectedLocation.lat.toFixed(5)}, ${selectedLocation.lng.toFixed(5)}`}
                    </p>
                    <div className="map-selection-actions">
                      <button
                        type="button"
                        className="use-location-btn"
                        disabled={selectedLocation.loadingAddress}
                        onClick={handleUseSelectedLocation}
                      >
                        Sử dụng vị trí này cho bài đăng
                      </button>
                      <button
                        type="button"
                        className="quick-location-btn"
                        onClick={handlePinDefaultLocation}
                      >
                        📍 Ghim 12 Trịnh Đình Thảo
                      </button>
                      {postLocation &&
                        postLocation.lat === selectedLocation.lat &&
                        postLocation.lng === selectedLocation.lng && (
                          <span className="map-attached-badge">
                            ✓ Đã gắn vào bài đăng
                          </span>
                        )}
                    </div>
                  </div>
                  {!selectedLocation.loadingAddress && (
                    <input
                      type="text"
                      className="location-address-input"
                      placeholder="Bổ sung hoặc sửa địa chỉ cụ thể (số nhà, hẻm, tên quán...)"
                      value={selectedLocation.address}
                      onChange={(e) =>
                        setSelectedLocation((prev) =>
                          prev ? { ...prev, address: e.target.value } : prev
                        )
                      }
                    />
                  )}
                </div>
              ) : (
                <div className="location-picker-footer">
                  <p className="map-hint-text">
                    Nhấn vào bản đồ hoặc tìm địa điểm để chọn vị trí.
                  </p>
                  <button
                    type="button"
                    className="quick-location-btn"
                    onClick={handlePinDefaultLocation}
                  >
                    📍 Ghim 12 Trịnh Đình Thảo
                  </button>
                </div>
              )}
            </section>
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
              {activeMembers.map((member) => (
                <li key={member.name} className="member-item">
                  <UserAvatar name={member.name} className="member-avatar" />
                  <div className="member-info">
                    <div className="member-name-row">
                      <strong>{member.name}</strong>
                      {member.isCurrentUser && (
                        <span className="member-you-tag">Bạn</span>
                      )}
                    </div>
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
