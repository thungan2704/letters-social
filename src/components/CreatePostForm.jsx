import { useRef, useState } from "react";
import UserAvatar from "./UserAvatar";

const MAX_CONTENT_LENGTH = 250;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

// Hàm khử trùng và chuẩn hóa chuỗi đầu vào
function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, "") // Loại bỏ thẻ HTML thô (vd: <script>, <b>)
    .replace(/[ \t]+/g, " ") // Gộp nhiều dấu cách liên tiếp thành 1 dấu cách
    .trim(); // Xóa khoảng trắng dư ở đầu và cuối
}

function CreatePostForm({
  onAddPost,
  defaultAuthor,
  postLocation = null,
  onClearLocation,
  onChangeLocationAddress,
}) {
  const [author, setAuthor] = useState(defaultAuthor || "");
  const [topic, setTopic] = useState("React");
  const [visibility, setVisibility] = useState("public");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [imageName, setImageName] = useState("");
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        image: "Vui lòng chỉ chọn tệp hình ảnh (JPG, PNG, GIF...).",
      }));
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setErrors((prev) => ({
        ...prev,
        image: "Kích thước ảnh tối đa là 5MB.",
      }));
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result);
      setImageName(file.name);
      setErrors((prev) => ({ ...prev, image: "" }));
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveImage() {
    setImage("");
    setImageName("");
    setErrors((prev) => ({ ...prev, image: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function validateForm(cleanAuthor, cleanContent) {
    const nextErrors = {};

    if (!cleanAuthor) {
      nextErrors.author = "Vui lòng nhập tên tác giả.";
    } else if (cleanAuthor.length < 2) {
      nextErrors.author = "Tên tác giả phải có ít nhất 2 ký tự.";
    }

    if (!cleanContent) {
      nextErrors.content = "Nội dung bài viết không được để trống.";
    } else if (cleanContent.length < 5) {
      nextErrors.content = "Nội dung bài viết cần tối thiểu 5 ký tự.";
    } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
      nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`;
    }

    return nextErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();

    // Bước 1: Khử trùng dữ liệu trước khi kiểm tra
    const cleanAuthor = sanitizeText(author);
    const cleanContent = sanitizeText(content);

    // Bước 2: Xác thực dữ liệu sạch
    const validationErrors = validateForm(cleanAuthor, cleanContent);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const cleanLocation = postLocation
      ? {
          ...postLocation,
          address: postLocation.address ? postLocation.address.trim() : "",
        }
      : null;

    // Bước 3: Truyền dữ liệu hợp lệ lên component cha (App)
    const isSuccess = onAddPost({
      author: cleanAuthor,
      topic,
      visibility,
      content: cleanContent,
      image,
      location: cleanLocation,
    });

    if (isSuccess === false) {
      return;
    }

    // Bước 4: Đặt lại form về trạng thái ban đầu khi gửi thành công
    setAuthor(defaultAuthor || "");
    setTopic("React");
    setVisibility("public");
    setContent("");
    setImage("");
    setImageName("");
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    alert("Đăng bài viết thành công!");
  }

  return (
    <section className="post-form-card">
      <div className="post-form-header">
        <UserAvatar
          name={author.trim() || "Bạn"}
          className="composer-avatar"
        />
        <div>
          <h2>Tạo bài viết mới</h2>
          <p className="post-form-subtitle">Hôm nay bạn có gì muốn chia sẻ?</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="post-form" noValidate>
        <div className="form-group">
          <label htmlFor="author">Tên tác giả</label>
          <input
            id="author"
            type="text"
            placeholder="Nhập họ tên của bạn..."
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value);
              if (errors.author) setErrors((prev) => ({ ...prev, author: "" }));
            }}
          />
          {errors.author && (
            <small className="error-text">{errors.author}</small>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="topic">Chủ đề</label>
            <select
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option value="React">React</option>
              <option value="JavaScript">JavaScript</option>
              <option value="UI/UX">UI/UX</option>
              <option value="Công nghệ">Công nghệ</option>
              <option value="Chia sẻ học tập">Chia sẻ học tập</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="visibility">Chế độ đăng</label>
            <select
              id="visibility"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
            >
              <option value="public">Công khai</option>
              <option value="private">Riêng tư</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="content">
            Nội dung bài viết ({content.length}/{MAX_CONTENT_LENGTH})
          </label>
          <textarea
            id="content"
            rows="3"
            placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errors.content)
                setErrors((prev) => ({ ...prev, content: "" }));
            }}
          />
          {errors.content && (
            <small className="error-text">{errors.content}</small>
          )}
        </div>

        <div className="form-group">
          {image && (
            <div className="image-preview-box">
              <img src={image} alt="Xem trước ảnh" className="image-preview" />
              <button
                type="button"
                className="remove-image-btn"
                onClick={handleRemoveImage}
              >
                Xóa ảnh
              </button>
            </div>
          )}
          {errors.image && <small className="error-text">{errors.image}</small>}
        </div>

        {postLocation && (
          <div className="attached-location-box">
            <div className="attached-location-banner">
              <span>
                📍 Vị trí đính kèm:{" "}
                {postLocation.address ||
                  `${postLocation.lat.toFixed(5)}, ${postLocation.lng.toFixed(5)}`}
              </span>
              <button
                type="button"
                className="clear-location-btn"
                onClick={onClearLocation}
              >
                Bỏ vị trí
              </button>
            </div>
            <input
              type="text"
              className="location-address-input"
              placeholder="Bổ sung hoặc sửa địa chỉ cụ thể (số nhà, hẻm, tên quán...)"
              value={postLocation.address || ""}
              onChange={(e) => onChangeLocationAddress?.(e.target.value)}
            />
          </div>
        )}

        <div className="form-footer">
          <div className="upload-bar">
            <label htmlFor="post-image" className="upload-btn">
              + Thêm ảnh
            </label>
            <input
              ref={fileInputRef}
              id="post-image"
              type="file"
              accept="image/*"
              className="file-input-hidden"
              onChange={handleImageChange}
            />
            {imageName && <span className="upload-file-name">{imageName}</span>}
          </div>

          <button type="submit" className="submit-btn">
            Đăng bài
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreatePostForm;
