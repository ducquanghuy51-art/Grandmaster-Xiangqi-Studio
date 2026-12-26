import type { OpeningInfo } from './types';

export const OPENING_BOOK: OpeningInfo[] = [
  // Pháo Đầu (Trung Pháo) & các biến hóa lớn
  {
    id: 'phao-dau-binh-phong-ma-tam-binh',
    name: 'Pháo Đầu Tam Binh đối Bình Phong Mã',
    englishName: 'Central Cannon (3rd Pawn) vs Screen Horses',
    category: 'Pháo Đầu',
    summary: 'Thế trận đối công kinh điển nhất lịch sử Cờ Tướng: Đỏ tiến Binh 3 mở đường Mã, Đen dựng Bình Phong Mã chắc chắn phản kích.',
    moves: ['h2e2', 'h9g7', 'h0g2', 'i9h9', 'i0h0', 'b9c7', 'g3g4'],
  },
  {
    id: 'phao-dau-binh-phong-ma-that-binh',
    name: 'Pháo Đầu Thất Binh đối Bình Phong Mã',
    englishName: 'Central Cannon (7th Pawn) vs Screen Horses',
    category: 'Pháo Đầu',
    summary: 'Đỏ đẩy Binh 7 sớm nhằm kiềm chế cánh phải của Đen và tạo thế công trung lộ – cánh trái mạnh mẽ.',
    moves: ['h2e2', 'h9g7', 'h0g2', 'i9h9', 'i0h0', 'b9c7', 'c3c4'],
  },
  {
    id: 'phao-dau-binh-phong-ma-right',
    name: 'Pháo Đầu đối Bình Phong Mã',
    englishName: 'Central Cannon vs Screen Horses',
    category: 'Pháo Đầu',
    summary: 'Bình Phong Mã (hai Mã lên lộ 3 và 7 bảo vệ tốt đầu) là phòng tuyến kinh điển chống Pháo Đầu.',
    moves: ['h2e2', 'h9g7', 'h0g2', 'b9c7'],
  },
  {
    id: 'phao-dau-binh-phong-ma-alt',
    name: 'Pháo Đầu đối Bình Phong Mã',
    englishName: 'Central Cannon vs Screen Horses',
    category: 'Pháo Đầu',
    summary: 'Đen nhanh chóng triển khai song Mã giữ chặt trung lộ, chuẩn bị bình Pháo đổi Xe phản tiên.',
    moves: ['h2e2', 'b9c7', 'h0g2', 'h9g7'],
  },
  {
    id: 'phao-dau-binh-phong-ma-left',
    name: 'Pháo Đầu đối Bình Phong Mã',
    englishName: 'Central Cannon vs Screen Horses',
    category: 'Pháo Đầu',
    summary: 'Bố cục Pháo Đầu cánh trái đối Bình Phong Mã cân bằng và sắc bén.',
    moves: ['b2e2', 'b9c7', 'b0c2', 'h9g7'],
  },
  {
    id: 'thuan-phao-truc-xa-hoanh-xa',
    name: 'Thuận Pháo Trực Xa đối Hoành Xa',
    englishName: 'Same-Direction Cannons (Straight vs Lateral Chariot)',
    category: 'Thuận Pháo',
    summary: 'Đỏ xuất Trực Xa chiếm lộ sườn, Đen xuất Hoành Xa linh hoạt chuyển cánh — thế trận đối sát cực kỳ kịch tính.',
    moves: ['h2e2', 'h7e7', 'h0g2', 'h9g7', 'i0h0', 'i9i8'],
  },
  {
    id: 'thuan-phao-hoanh-xa-truc-xa',
    name: 'Thuận Pháo Hoành Xa phá Trực Xa',
    englishName: 'Same-Direction Cannons (Lateral vs Straight Chariot)',
    category: 'Thuận Pháo',
    summary: 'Đỏ lên Hoành Xa sẵn sàng chiếm lộ 4 hoặc 6, gây sức ép trực diện lên trung lộ đối phương.',
    moves: ['h2e2', 'h7e7', 'h0g2', 'h9g7', 'i0i1', 'i9h9'],
  },
  {
    id: 'thuan-phao-right',
    name: 'Thuận Pháo (Đấu Pháo Cùng Cánh)',
    englishName: 'Same-Direction Cannons',
    category: 'Thuận Pháo',
    summary: 'Hai bên cùng vào Pháo Đầu một phía, tạo cuộc đua xuất Xe và tấn công quyết liệt ngay từ khai cuộc.',
    moves: ['h2e2', 'h7e7'],
  },
  {
    id: 'thuan-phao-left',
    name: 'Thuận Pháo (Đấu Pháo Cùng Cánh)',
    englishName: 'Same-Direction Cannons',
    category: 'Thuận Pháo',
    summary: 'Hai bên vào Pháo Đầu cùng hướng, triển khai thế trận đối công tốc độ cao.',
    moves: ['b2e2', 'b7e7'],
  },
  {
    id: 'nghich-phao-right',
    name: 'Nghịch Pháo (Liệt Thủ Pháo)',
    englishName: 'Opposite-Direction Cannons',
    category: 'Nghịch Pháo',
    summary: 'Hai bên vào Pháo Đầu ngược cánh nhau — khai cuộc đầy chất giang hồ, xô xát mạnh ở hai cánh.',
    moves: ['h2e2', 'b7e7'],
  },
  {
    id: 'nghich-phao-left',
    name: 'Nghịch Pháo (Liệt Thủ Pháo)',
    englishName: 'Opposite-Direction Cannons',
    category: 'Nghịch Pháo',
    summary: 'Liệt Thủ Pháo đối công rực lửa, tranh đoạt quyền tiên thủ bằng tốc độ ra quân.',
    moves: ['b2e2', 'h7e7'],
  },
  {
    id: 'phan-cung-ma-right',
    name: 'Pháo Đầu đối Phản Cung Mã',
    englishName: 'Central Cannon vs Sandwich Horse Defense',
    category: 'Phản Cung Mã',
    summary: 'Đen lùi Pháo về sĩ giác bảo vệ trung lộ kết hợp Mã lên lộ 3/7 — thế phòng ngự phản công cực kỳ lợi hại.',
    moves: ['h2e2', 'b9c7', 'h0g2', 'h7f7'],
  },
  {
    id: 'phan-cung-ma-alt',
    name: 'Pháo Đầu đối Phản Cung Mã',
    englishName: 'Central Cannon vs Sandwich Horse Defense',
    category: 'Phản Cung Mã',
    summary: 'Phản Cung Mã linh hoạt giăng bẫy cánh trái, chờ thời cơ phản đòn vào trung lộ.',
    moves: ['h2e2', 'h9g7', 'h0g2', 'b7d7'],
  },
  {
    id: 'don-de-ma-right',
    name: 'Pháo Đầu đối Đơn Đề Mã',
    englishName: 'Central Cannon vs Single Horse Defense',
    category: 'Đơn Đề Mã',
    summary: 'Đen nhảy một Mã ra biên để mở đường Xe nhanh, tạo thế trận phòng thủ chặt và giàu tính bất ngờ.',
    moves: ['h2e2', 'b9a7'],
  },
  {
    id: 'don-de-ma-alt',
    name: 'Pháo Đầu đối Đơn Đề Mã',
    englishName: 'Central Cannon vs Single Horse Defense',
    category: 'Đơn Đề Mã',
    summary: 'Biến hóa Đơn Đề Mã giúp Đen sớm nối thông hai Xe và tránh các bẫy quen thuộc của Bình Phong Mã.',
    moves: ['h2e2', 'h9i7'],
  },
  {
    id: 'phao-dau-right',
    name: 'Trung Pháo (Pháo Đầu)',
    englishName: 'Central Cannon Opening',
    category: 'Pháo Đầu',
    summary: 'Khai cuộc chủ công mạnh mẽ nhất Cờ Tướng, nhắm thẳng vào Tốt đầu và trung lộ đối phương.',
    moves: ['h2e2'],
  },
  {
    id: 'phao-dau-left',
    name: 'Trung Pháo (Pháo Đầu)',
    englishName: 'Central Cannon Opening',
    category: 'Pháo Đầu',
    summary: 'Khai cuộc chủ công bằng Pháo 8 bình 5, áp đặt nhịp độ ngay từ nước đầu tiên.',
    moves: ['b2e2'],
  },
  {
    id: 'phi-tuong-cuoc-left',
    name: 'Phi Tượng Cuộc',
    englishName: 'Elephant Opening',
    category: 'Phi Tượng',
    summary: 'Đỏ lên Tượng giữa vững chắc, lấy nhu khắc cương, dẫn ván đấu vào thế trận nội lực sâu sắc.',
    moves: ['c0e2'],
  },
  {
    id: 'phi-tuong-cuoc-right',
    name: 'Phi Tượng Cuộc',
    englishName: 'Elephant Opening',
    category: 'Phi Tượng',
    summary: 'Khai cuộc điềm tĩnh, củng cố trung lộ trước khi chuyển sang phản công ở trung cuộc.',
    moves: ['g0e2'],
  },
  {
    id: 'tien-nhan-chi-lo-tot-day-phao',
    name: 'Tiên Nhân Chỉ Lộ đối Tốt Đáy Pháo',
    englishName: "Pawn Opening vs Opposing Cannon",
    category: 'Tiên Nhân Chỉ Lộ',
    summary: 'Đỏ tiến Binh thăm dò, Đen lập tức bình Pháo nhắm thẳng lộ Binh — thế đối đầu tinh tế bậc nhất.',
    moves: ['c3c4', 'b7c7'],
  },
  {
    id: 'tien-nhan-chi-lo-left',
    name: 'Tiên Nhân Chỉ Lộ (Binh 7 tấn 1)',
    englishName: "Angel's Guide (7th Pawn Opening)",
    category: 'Tiên Nhân Chỉ Lộ',
    summary: 'Nước đi thăm dò đầy uyển chuyển, mở đường cho Mã và linh hoạt chuyển đổi nhiều hệ thống khai cuộc.',
    moves: ['c3c4'],
  },
  {
    id: 'tien-nhan-chi-lo-right',
    name: 'Tiên Nhân Chỉ Lộ (Binh 3 tấn 1)',
    englishName: "Angel's Guide (3rd Pawn Opening)",
    category: 'Tiên Nhân Chỉ Lộ',
    summary: 'Tiến Binh 3 khai thông lộ Mã phải, sẵn sàng ứng biến theo phản ứng của đối thủ.',
    moves: ['g3g4'],
  },
  {
    id: 'qua-cung-phao-right',
    name: 'Quá Cung Pháo',
    englishName: 'Palace-Crossing Cannon',
    category: 'Quá Cung Pháo',
    summary: 'Pháo vượt qua trung lộ sang lộ 6 (hoặc 4), tập trung hỏa lực cánh đối diện và củng cố sĩ giác.',
    moves: ['h2d2'],
  },
  {
    id: 'qua-cung-phao-left',
    name: 'Quá Cung Pháo',
    englishName: 'Palace-Crossing Cannon',
    category: 'Quá Cung Pháo',
    summary: 'Bình Pháo qua cung, linh hoạt lên Mã chính và tạo thế tấn công kín kẽ.',
    moves: ['b2f2'],
  },
  {
    id: 'khoi-ma-cuoc-right',
    name: 'Khởi Mã Cuộc',
    englishName: 'Knight Opening',
    category: 'Khởi Mã',
    summary: 'Triển khai Mã chính sớm, giữ bí mật hướng đi của Pháo và hướng tới thế cờ linh hoạt.',
    moves: ['h0g2'],
  },
  {
    id: 'khoi-ma-cuoc-left',
    name: 'Khởi Mã Cuộc',
    englishName: 'Knight Opening',
    category: 'Khởi Mã',
    summary: 'Lên Mã trái vững vàng, kiểm soát trung tâm mềm dẻo trước khi quyết định hướng công.',
    moves: ['b0c2'],
  },
  {
    id: 'si-giac-phao-right',
    name: 'Sĩ Giác Pháo',
    englishName: 'Advisor-Corner Cannon',
    category: 'Sĩ Giác Pháo',
    summary: 'Bình Pháo vào góc Sĩ, vừa che chắn trung lộ vừa chuẩn bị lên Sĩ và điều Xe cánh mạnh.',
    moves: ['h2f2'],
  },
  {
    id: 'si-giac-phao-left',
    name: 'Sĩ Giác Pháo',
    englishName: 'Advisor-Corner Cannon',
    category: 'Sĩ Giác Pháo',
    summary: 'Thế trận linh hoạt của các danh thủ hiện đại, dễ dàng chuyển hóa sang Pháo Đầu hoặc Phi Tượng.',
    moves: ['b2d2'],
  },
];

// Cây nước đi sách khai cuộc cho AI (ICCS sequence -> danh sách nước đáp chuẩn)
export const AI_BOOK_RESPONSES: Record<string, string[]> = {
  // Đỏ đi tiên
  '': ['h2e2', 'c3c4', 'g0e2', 'h0g2', 'h2d2'],
  // Đen đáp lại Pháo Đầu phải (h2e2)
  h2e2: ['h9g7', 'h7e7', 'b9c7', 'b7e7'],
  // Đen đáp lại Pháo Đầu trái (b2e2)
  b2e2: ['b9c7', 'b7e7', 'h9g7', 'h7e7'],
  // Pháo đầu đối Bình Phong Mã
  'h2e2 h9g7': ['h0g2', 'b0c2'],
  'h2e2 h9g7 h0g2': ['i9h9', 'b9c7', 'g6g5'],
  'h2e2 h9g7 h0g2 i9h9': ['i0h0', 'c3c4'],
  'h2e2 h9g7 h0g2 i9h9 i0h0': ['b9c7', 'c6c5'],
  'h2e2 h9g7 h0g2 i9h9 i0h0 b9c7': ['g3g4', 'c3c4', 'b0c2'],
  'h2e2 h9g7 h0g2 b9c7': ['i0h0', 'c3c4', 'g3g4'],
  'h2e2 b9c7': ['h0g2', 'b0c2'],
  'h2e2 b9c7 h0g2': ['h9g7', 'h7f7', 'a9b9'],
  // Thuận Pháo
  'h2e2 h7e7': ['h0g2', 'b0c2'],
  'h2e2 h7e7 h0g2': ['h9g7', 'b9c7'],
  'h2e2 h7e7 h0g2 h9g7': ['i0h0', 'i0i1'],
  'h2e2 h7e7 h0g2 h9g7 i0h0': ['i9i8', 'b9c7'],
  'h2e2 h7e7 h0g2 h9g7 i0i1': ['i9h9', 'b9c7'],
  // Nghịch Pháo
  'h2e2 b7e7': ['h0g2', 'b0c2'],
  'h2e2 b7e7 h0g2': ['b9c7', 'h9g7'],
  // Phi Tượng Cuộc
  g0e2: ['b7c7', 'h7e7', 'h9g7', 'c6c5'],
  c0e2: ['h7g7', 'b7e7', 'b9c7', 'g6g5'],
  // Tiên Nhân Chỉ Lộ
  c3c4: ['b7c7', 'c6c5', 'g6g5', 'g9e7'],
  g3g4: ['h7g7', 'g6g5', 'c6c5', 'c9e7'],
  // Khởi Mã Cuộc
  h0g2: ['c6c5', 'h7e7', 'g6g5', 'h9g7'],
  b0c2: ['g6g5', 'b7e7', 'c6c5', 'b9c7'],
  // Quá Cung Pháo
  h2d2: ['h9g7', 'b7e7', 'c6c5'],
  b2f2: ['b9c7', 'h7e7', 'g6g5'],
};

/**
 * Nhận diện tên thế trận Khai cuộc khớp dài nhất với chuỗi nước đi ICCS từ đầu ván.
 */
export function detectOpening(iccsHistory: string[]): OpeningInfo | null {
  if (iccsHistory.length === 0) return null;

  let best: OpeningInfo | null = null;
  for (const opening of OPENING_BOOK) {
    if (opening.moves.length > iccsHistory.length) continue;
    let matches = true;
    for (let i = 0; i < opening.moves.length; i++) {
      if (opening.moves[i] !== iccsHistory[i]) {
        matches = false;
        break;
      }
    }
    if (matches && (!best || opening.moves.length > best.moves.length)) {
      best = opening;
    }
  }
  return best;
}

export function getBookIccsMove(iccsHistory: string[]): string | null {
  const key = iccsHistory.join(' ');
  const candidates = AI_BOOK_RESPONSES[key];
  if (!candidates || candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

/** Danh sách khai cuộc tiêu biểu (không trùng biến đối xứng) dùng cho trình duyệt Khai cuộc */
export interface OpeningCatalogItem extends OpeningInfo {
  code: string;
  vietPreview: string;
}

export const OPENING_CATALOG: OpeningCatalogItem[] = [
  // Nhóm Pháo Đầu
  {
    ...OPENING_BOOK[0],
    code: 'C01',
    vietPreview: 'P2-5 M8.7 M2.3 X9-8 X1-2 M2.3 B3.1',
  },
  {
    ...OPENING_BOOK[1],
    code: 'C02',
    vietPreview: 'P2-5 M8.7 M2.3 X9-8 X1-2 M2.3 B7.1',
  },
  {
    ...OPENING_BOOK[2],
    code: 'C03',
    vietPreview: 'P2-5 M8.7 M2.3 M2.3',
  },
  {
    id: 'phao-dau-cap-tien-trung-binh',
    name: 'Pháo Đầu Cấp Tiến Trung Binh',
    englishName: 'Central Cannon Rapid Center Pawn',
    category: 'Pháo Đầu',
    summary: 'Đỏ đẩy thẳng Binh 5 qua sông sớm nhằm phá vỡ trung lộ Bình Phong Mã — lối đánh tấn công sắc bén bậc nhất.',
    moves: ['h2e2', 'h9g7', 'h0g2', 'i9h9', 'i0h0', 'b9c7', 'e3e4'],
    code: 'C04',
    vietPreview: 'P2-5 M8.7 M2.3 X9-8 X1-2 M2.3 B5.1',
  },
  {
    id: 'ngu-that-phao-binh-phong-ma',
    name: 'Ngũ Thất Pháo đối Bình Phong Mã',
    englishName: '5-7 Cannons vs Screen Horses',
    category: 'Pháo Đầu',
    summary: 'Đỏ bố trí Pháo 2 bình 5 kết hợp Pháo 8 bình 7, gây áp lực đồng thời lên trung lộ và cánh Tượng đối phương.',
    moves: ['h2e2', 'h9g7', 'h0g2', 'b9c7', 'i0h0', 'i9h9', 'b2c2'],
    code: 'C05',
    vietPreview: 'P2-5 M8.7 M2.3 M2.3 X1-2 X9-8 P8-7',
  },
  {
    id: 'ngu-luc-phao-binh-phong-ma',
    name: 'Ngũ Lục Pháo đối Bình Phong Mã',
    englishName: '5-6 Cannons vs Screen Horses',
    category: 'Pháo Đầu',
    summary: 'Pháo 8 bình 6 tạo thế chắc chắn, ngăn chặn đòn bình Pháo đổi Xe và chuẩn bị xuất động Song Xe.',
    moves: ['h2e2', 'h9g7', 'h0g2', 'b9c7', 'i0h0', 'i9h9', 'b2d2'],
    code: 'C06',
    vietPreview: 'P2-5 M8.7 M2.3 M2.3 X1-2 X9-8 P8-6',
  },
  {
    id: 'ngu-bat-phao-binh-phong-ma',
    name: 'Ngũ Bát Pháo đối Bình Phong Mã',
    englishName: '5-8 Cannons vs Screen Horses',
    category: 'Pháo Đầu',
    summary: 'Giữ Pháo lộ 8 sẵn sàng xuất Trực Xe cánh trái, một trong những hệ thống Pháo Đầu ổn định nhất.',
    moves: ['h2e2', 'h9g7', 'h0g2', 'b9c7', 'b0c2', 'i9h9'],
    code: 'C07',
    vietPreview: 'P2-5 M8.7 M2.3 M2.3 M8.7 X9-8',
  },
  {
    id: 'phao-dau-tuan-ha-phao',
    name: 'Pháo Đầu Tuần Hà Pháo',
    englishName: 'Central Cannon Riverbank Cannon',
    category: 'Pháo Đầu',
    summary: 'Đỏ đẩy Pháo trái lên tuyến hà (P8.2) để linh hoạt chuyển cánh đánh vào điểm yếu cánh phải Đen.',
    moves: ['h2e2', 'h9g7', 'h0g2', 'b9c7', 'b2b4'],
    code: 'C08',
    vietPreview: 'P2-5 M8.7 M2.3 M2.3 P8.2',
  },
  {
    id: 'phao-dau-qua-ha-xe',
    name: 'Pháo Đầu Quá Hà Xe đối Bình Phong Mã',
    englishName: 'Central Cannon River-Crossing Chariot',
    category: 'Pháo Đầu',
    summary: 'Đỏ đưa Xe phải vượt sông sớm áp sát tuyến Tốt Đen, mở màn cho trận chiến chiến thuật cực kỳ căng thẳng.',
    moves: ['h2e2', 'h9g7', 'h0g2', 'i9h9', 'i0h0', 'b9c7', 'h0h6'],
    code: 'C09',
    vietPreview: 'P2-5 M8.7 M2.3 X9-8 X1-2 M2.3 X2.6',
  },

  // Nhóm Thuận Pháo
  {
    ...OPENING_BOOK[5],
    code: 'T01',
    vietPreview: 'P2-5 P8-5 M2.3 M8.7 X1-2 X9.1',
  },
  {
    ...OPENING_BOOK[6],
    code: 'T02',
    vietPreview: 'P2-5 P8-5 M2.3 M8.7 X1.1 X9-8',
  },
  {
    id: 'thuan-phao-hoan-khai-xa',
    name: 'Thuận Pháo Hoãn Khai Xa',
    englishName: 'Same-Direction Cannons Delayed Chariot',
    category: 'Thuận Pháo',
    summary: 'Đỏ không vội xuất Xe phải mà phát triển Mã trái và Binh trước, giăng bẫy phản công sâu trong trung cuộc.',
    moves: ['h2e2', 'h7e7', 'h0g2', 'h9g7', 'b0c2', 'i9h9'],
    code: 'T03',
    vietPreview: 'P2-5 P8-5 M2.3 M8.7 M8.7 X9-8',
  },
  {
    id: 'thuan-phao-truc-xa-doi-truc-xa',
    name: 'Thuận Pháo Song Trực Xa',
    englishName: 'Same-Direction Cannons Both Straight Chariots',
    category: 'Thuận Pháo',
    summary: 'Cả hai bên cùng xuất Trực Xa tranh đoạt trục sườn, nhịp độ đôi công cực cao ngay từ 5 nước đầu.',
    moves: ['h2e2', 'h7e7', 'h0g2', 'h9g7', 'i0h0', 'i9h9'],
    code: 'T04',
    vietPreview: 'P2-5 P8-5 M2.3 M8.7 X1-2 X9-8',
  },

  // Nhóm Nghịch Pháo / Liệt Thủ Pháo
  {
    ...OPENING_BOOK[9],
    code: 'N01',
    vietPreview: 'P2-5 P2-5',
  },
  {
    id: 'dai-liet-thu-phao',
    name: 'Đại Liệt Thủ Pháo (Nghịch Pháo Xô Xát)',
    englishName: 'Grand Opposite-Direction Cannons',
    category: 'Nghịch Pháo',
    summary: 'Đen đáp trả Pháo 2 bình 5 ngược cánh rồi xuất tốc độ Mã – Xe, tạo thế trận giang hồ kịch liệt.',
    moves: ['h2e2', 'b7e7', 'h0g2', 'b9c7', 'i0h0', 'a9b9'],
    code: 'N02',
    vietPreview: 'P2-5 P2-5 M2.3 M2.3 X1-2 X1-2',
  },

  // Nhóm Phản Cung Mã & Đơn Đề Mã & Uyên Ương Pháo
  {
    ...OPENING_BOOK[11],
    code: 'P01',
    vietPreview: 'P2-5 M2.3 M2.3 P8-6',
  },
  {
    ...OPENING_BOOK[13],
    code: 'D01',
    vietPreview: 'P2-5 M2.1',
  },
  {
    id: 'quy-boi-phao',
    name: 'Pháo Đầu đối Quy Bối Pháo',
    englishName: 'Central Cannon vs Tortoise Shell Cannon',
    category: 'Phản Cung Mã',
    summary: 'Đen thoái Pháo lộ 8 về tuyến đáy rồi chuyển sang cánh kia, lối phòng thủ độc đáo giàu tính biến hóa.',
    moves: ['h2e2', 'h9g7', 'h0g2', 'h7h8'],
    code: 'P02',
    vietPreview: 'P2-5 M8.7 M2.3 P8/1',
  },

  // Nhóm Bình ổn (Phi Tượng, Tiên Nhân Chỉ Lộ, Quá Cung Pháo, Khởi Mã, Sĩ Giác Pháo, Kim Câu Pháo)
  {
    ...OPENING_BOOK[17],
    code: 'E01',
    vietPreview: 'T7.5',
  },
  {
    id: 'phi-tuong-doi-ta-trung-phao',
    name: 'Phi Tượng Cuộc đối Tả Trung Pháo',
    englishName: 'Elephant Opening vs Left Central Cannon',
    category: 'Phi Tượng',
    summary: 'Đỏ Phi Tượng lấy nhu khắc cương, Đen lập tức đóng Pháo Đầu phản tiên — hệ thống hiện đại cực kỳ phổ biến.',
    moves: ['g0e2', 'b7e7', 'h0g2', 'b9c7'],
    code: 'E02',
    vietPreview: 'T3.5 P2-5 M2.3 M2.3',
  },
  {
    ...OPENING_BOOK[19],
    code: 'B01',
    vietPreview: 'B7.1 P2-3',
  },
  {
    ...OPENING_BOOK[22],
    code: 'Q01',
    vietPreview: 'P2-6',
  },
  {
    ...OPENING_BOOK[24],
    code: 'M01',
    vietPreview: 'M2.3',
  },
  {
    ...OPENING_BOOK[26],
    code: 'S01',
    vietPreview: 'P2-4',
  },
];


