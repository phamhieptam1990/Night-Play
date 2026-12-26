/* Bốn trang sổ bài 34 (đúng ý bài gốc) và mục lục. */
import { chainScene, roleScene, traitScene, jobScene } from "./scenes.js";

const step = (line, state) => ({ line, state });
const STAGES = [
  "Khảo sát: gặp khách, tìm hiểu việc, lập hồ sơ yêu cầu.",
  "Phân tích: viết đủ phần mềm phải làm gì.",
  "Thiết kế: tổng thể, dữ liệu, chức năng, giao diện.",
  "Lập trình: viết mã cho từng chức năng.",
  "Kiểm thử: tìm, bỏ lỗi; đối chiếu thiết kế.",
  "Chuyển giao: cài đặt, nhập dữ liệu, chỉ người dùng.",
  "Bảo trì: sửa sai, nâng cấp; có thể mở vòng mới.",
];

export const PAGES = [
  { id: "chain", kind: "steps", name: "Bảy công đoạn", sub: "Mỗi bước dùng kết quả bước trước.", scene: chainScene,
    steps: STAGES.map((t, i) => step(t, i)),
    why: { text: "Phát triển phần mềm không chỉ là lập trình, và có thể lặp lại.", view: { yaw: 0.35, pitch: 0.2 } } },
  { id: "roles", kind: "compare", name: "Vai trò", keepName: true, line: "Mỗi người một vai.", sub: "Chọn một vai.", scene: roleScene,
    items: [
      { id: "dev", name: "Lập trình viên", short: "Lập trình", line: "Lập trình viên: viết mã lệnh." },
      { id: "eng", name: "Kĩ sư phần mềm", short: "Kĩ sư", line: "Kĩ sư phần mềm: phân tích, thiết kế." },
      { id: "pm", name: "Quản trị dự án", short: "Quản trị", line: "Quản trị dự án: lập kế hoạch, điều phối." },
    ],
    why: { text: "Kĩ sư không nhất thiết viết mã, nhưng hiểu lập trình rất quan trọng.", view: { yaw: -0.25, pitch: 0.18 } } },
  { id: "traits", kind: "compare", name: "Tố chất", keepName: true, line: "Vai nào cần gì?", sub: "Chọn một vai.", scene: traitScene,
    items: [
      { id: "dev", name: "Lập trình viên", short: "Lập trình", line: "Cẩn thận, tỉ mỉ, làm chủ ngôn ngữ lập trình." },
      { id: "eng", name: "Kĩ sư phần mềm", short: "Kĩ sư", line: "Giỏi phân tích, thiết kế; hiểu lập trình." },
      { id: "pm", name: "Quản trị dự án", short: "Quản trị", line: "Có tầm nhìn, biết lập kế hoạch và điều phối." },
    ],
    why: { text: "Quản trị dự án theo suốt cả bảy công đoạn, không riêng bước nào.", view: { yaw: 0.25, pitch: 0.2 } } },
  { id: "jobs", kind: "steps", name: "Cơ hội nghề", sub: "Nhu cầu nhân lực thay đổi theo thời gian.", scene: jobScene,
    steps: [
      step("Lập trình ứng dụng và web.", 0), step("Ứng dụng di động và game.", 1),
      step("Trí tuệ nhân tạo.", 2), step("Quản trị hệ thống.", 3),
    ],
    why: { text: "Công nghệ đổi nhanh, nên người làm nghề phải học thêm đều.", view: { yaw: -0.3, pitch: 0.2 } } },
];

const I = {
  chain: '<path d="M5 12a3 3 0 100-.1M12 12a3 3 0 100-.1M19 12a3 3 0 100-.1"/>',
  team: '<path d="M8 9a3 3 0 100-.1M16 9a3 3 0 100-.1M3 20c0-6 10-6 10 0M11 20c0-6 10-6 10 0"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.500l6.100-.900z"/>',
  bag: '<path d="M4 8h16v11H4zM9 8V5h6v3"/>',
};
export const ENTRIES = [
  { id: "chain", label: "Bảy công đoạn", key: "khảo sát phân tích thiết kế lập trình kiểm thử chuyển giao bảo trì", icon: I.chain },
  { id: "roles", label: "Vai trò", key: "lập trình viên kĩ sư quản trị dự án", icon: I.team },
  { id: "traits", label: "Tố chất", key: "cẩn thận tỉ mỉ tầm nhìn điều phối kế hoạch", icon: I.star },
  { id: "jobs", label: "Cơ hội nghề", key: "web di động game trí tuệ nhân tạo quản trị hệ thống nhân lực", icon: I.bag },
];
