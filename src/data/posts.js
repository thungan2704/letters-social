import { DEFAULT_ADDRESS, DEFAULT_LOCATION } from "./location";
import postReactImg from "../assets/post-react.jpg";
import postComponentsImg from "../assets/post-components.jpg";
import postJsImg from "../assets/post-js.jpg";
import postUiuxImg from "../assets/post-uiux.jpg";
import postApi1Img from "../assets/post-api-1.jpg";
import postApi2Img from "../assets/post-api-2.jpg";
import postApi3Img from "../assets/post-api-3.jpg";
import postApi4Img from "../assets/post-api-4.jpg";

export const CLASS_MEMBERS = [
  "Thu Ngân",
  "Nguyễn Minh Anh",
  "Trần Quốc Bảo",
  "Lê Hoài Nam",
];

export const initialPosts = [
  {
    id: 1,
    author: "Nguyễn Minh Anh",
    topic: "React",
    time: "08:30",
    content:
      "Sáng sớm ngồi ôn lại React bên góc bàn quen, làm ly cà phê sữa đá xong thấy đầu óc tỉnh táo hẳn để chiến bài tập tuần này.",
    image: postReactImg,
    likes: 4,
    liked: false,
    saved: false,
    comments: [
      {
        id: 101,
        author: "Trần Quốc Bảo",
        content: "Góc học nhìn chill vậy bạn, nhìn ly cà phê mà thèm theo luôn!",
        time: "08:42",
      },
    ],
  },
  {
    id: 2,
    author: "Trần Quốc Bảo",
    topic: "React",
    time: "09:15",
    content:
      "Nay ngồi vẽ sơ đồ rồi tách thử Header, NewsFeed với PostCard ra từng file riêng. Lúc đầu truyền props qua lại hơi rối tí mà quen tay rồi thấy code gọn hẳn.",
    image: postComponentsImg,
    likes: 7,
    liked: false,
    saved: false,
    comments: [],
  },
  {
    id: 3,
    author: "Lê Hoài Nam",
    topic: "JavaScript",
    time: "10:00",
    content:
      "Chiều trốn nắng ra quán quen làm ly trà đào rồi ngồi vọc lại mấy bài JavaScript hôm trước. Hiểu rõ cách truyền props xong ghép giao diện nhanh hơn hẳn luôn.",
    image: postJsImg,
    likes: 3,
    liked: false,
    saved: false,
    comments: [],
  },
  {
    id: 4,
    author: "Thu Ngân",
    topic: "UI/UX",
    time: "13:45",
    content:
      "Kinh nghiệm xương máu của mình là cứ vẽ nháp bố cục ra sổ tay trước rồi mới mở máy viết CSS, chứ code thẳng luôn dễ sửa tới sửa lui lắm.",
    image: postUiuxImg,
    likes: 5,
    liked: false,
    saved: false,
    comments: [
      {
        id: 102,
        author: "Nguyễn Minh Anh",
        content: "Chuẩn luôn Ngân ơi, vẽ wireframe trước nhìn rõ bố cục hơn hẳn.",
        time: "14:02",
      },
    ],
  },
  {
    id: 5,
    author: "Thu Ngân",
    topic: "Chia sẻ học tập",
    time: "15:10",
    content:
      "Chiều nay cả nhóm hẹn nhau lên thư viện chạy deadline môn Ứng dụng Web. Ngồi bàn chung vậy mà hỏi bài nhau lẹ hơn hẳn ở nhà tự mò.",
    image: postApi1Img,
    likes: 6,
    liked: false,
    saved: false,
    comments: [],
  },
  {
    id: 6,
    author: "Nguyễn Minh Anh",
    topic: "Công nghệ",
    time: "16:20",
    content:
      "Cuối cùng cũng nhúng được bản đồ Mapbox vào trang với ghim vị trí ở Tân Phú rồi nè. Làm thêm ly cà phê sữa đá tự thưởng luôn.",
    image: postApi2Img,
    location: {
      lng: DEFAULT_LOCATION[0],
      lat: DEFAULT_LOCATION[1],
      address: DEFAULT_ADDRESS,
    },
    likes: 8,
    liked: false,
    saved: false,
    comments: [],
  },
  {
    id: 7,
    author: "Trần Quốc Bảo",
    topic: "Công nghệ",
    time: "19:40",
    content:
      "Tối bật đèn bàn ngồi chỉnh nốt phần giao diện và kiểm tra lại dữ liệu cho kịp bài tập nhóm. Thấy chạy mượt mà nhẹ cả người, chuẩn bị nghỉ ngơi thôi.",
    image: postApi3Img,
    likes: 4,
    liked: false,
    saved: false,
    comments: [],
  },
  {
    id: 8,
    author: "Lê Hoài Nam",
    topic: "Chia sẻ học tập",
    time: "17:05",
    content:
      "Tan học sớm đi dạo quanh sân trường nắng đẹp quá trời. Hẹn mọi người tuần sau mang bản demo lên lớp trình bày tiếp nhé!",
    image: postApi4Img,
    likes: 5,
    liked: false,
    saved: false,
    comments: [],
  },
];
