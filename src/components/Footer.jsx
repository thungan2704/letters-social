import { useRef, useState } from "react";
import MapView from "./MapView";

function Footer() {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState("");

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const rawValue = feedbackRef.current.value.trim();

    if (!rawValue) {
      setNotice("Vui lòng nhập góp ý trước khi gửi.");
      return;
    }

    setNotice(`Đã ghi nhận góp ý: "${rawValue}"`);
    feedbackRef.current.value = "";
  }

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-info">
          <p className="footer-copy">© 2026 | Letters Social Mini</p>
          <p className="footer-address">
            📍 12 Trịnh Đình Thảo, Q. Tân Phú, TP.HCM
          </p>
          <form onSubmit={handleFeedbackSubmit} className="footer-form">
            <input
              ref={feedbackRef}
              type="text"
              className="footer-input"
              placeholder="Góp ý nhanh cho lớp học..."
            />
            <button type="submit" className="footer-btn">
              Gửi góp ý
            </button>
          </form>
          {notice && <p className="footer-notice">{notice}</p>}
        </div>

        <div className="footer-map-box">
          <MapView
            className="footer-map-container"
            showSearch={false}
            allowSelect={false}
            scrollZoom={false}
            ariaLabel="Bản đồ vị trí ở chân trang"
          />
        </div>
      </div>
    </footer>
  );
}

export default Footer;

