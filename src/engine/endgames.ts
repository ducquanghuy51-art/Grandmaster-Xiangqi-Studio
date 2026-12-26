import type { EndgamePreset } from './types';

/**
 * Thư viện 36 thế cờ Xiangqi FEN kinh điển đầy đủ nhất:
 * - Nhóm 1: 13 Sát Pháp Kinh Điển (Thập Tam Sát Pháp)
 * - Nhóm 2: 12 Tàn Cuộc Thực Chiến Cơ Bản & Cao Cấp
 * - Nhóm 3: 11 Danh Cuộc & Cờ Thế Giang Hồ Bất Hủ
 * Mọi chuỗi FEN đều tuân thủ nghiêm ngặt chuẩn UCCI/WXF và luật đặt quân Cờ Tướng.
 */
export const ENDGAME_PRESETS: EndgamePreset[] = [
  // =========================================================================
  // NHÓM 1: 13 SÁT PHÁP KINH ĐIỂN (THẬP TAM SÁT PHÁP)
  // =========================================================================
  {
    id: 'ma-hau-phao-kinh-dien',
    title: 'Mã Hậu Pháo Kinh Điển',
    hanzi: '馬後砲',
    difficulty: 'Cơ bản',
    category: 'Sát pháp',
    description:
      'Đòn sát pháp nhập môn nổi tiếng nhất: Mã đứng trước khóa lộ thoát của Tướng, Pháo đứng ngay sau mượn Mã làm ngòi chiếu sát.',
    hint: 'Nhảy Mã lộ 5 tấn 6 (M5.6) đứng ngay trước mũi Pháo để tạo thế Mã Hậu Pháo sát cục!',
    fen: '3k1a3/9/5a3/9/4N4/3C5/9/9/r8/5K3 w - - 0 1',
  },
  {
    id: 'song-xe-tho',
    title: 'Song Xe Thố Sát Cuộc',
    hanzi: '雙車錯',
    difficulty: 'Cơ bản',
    category: 'Sát pháp',
    description:
      'Phối hợp hai Xe đánh chéo cánh (Song Xe Thố) luân phiên chiếu ngang và chiếu đáy khiến Tướng đối phương không kịp trở tay.',
    hint: 'Đưa Xe lộ 5 tiến thẳng tuyến đáy chiếu tướng, sau đó dùng Xe còn lại chiếu ngang dứt điểm.',
    fen: '3k5/9/3a1R3/4R4/9/9/9/9/9/5K3 w - - 0 1',
  },
  {
    id: 'thiet-mon-thuyen',
    title: 'Thiết Môn Thuyên (Then Cửa Sắt)',
    hanzi: '鐵門拴',
    difficulty: 'Cơ bản',
    category: 'Sát pháp',
    description:
      'Pháo đầu khóa chặt Sĩ ở trung lộ như thanh then cửa sắt, tạo điều kiện cho Xe hoặc Tốt đâm thẳng vào tuyến đáy chiếu bí.',
    hint: 'Tận dụng Pháo lộ 5 ghim chặt trung Sĩ, đưa Xe đâm xuống tuyến đáy bên cạnh Tướng Đen!',
    fen: '3ak4/4a4/4b4/9/9/3R5/4C4/9/9/5K3 w - - 0 1',
  },
  {
    id: 'muon-cung-sat-phap',
    title: 'Muộn Cung (Đánh Bí Trong Cung)',
    hanzi: '悶宮',
    difficulty: 'Cơ bản',
    category: 'Sát pháp',
    description:
      'Tướng bị chính quân Sĩ của mình vây kín đường thoát trong Cửu cung, chỉ cần một đòn Pháo đánh tuyến đáy là sát cục ngay.',
    hint: 'Bình Pháo vào trục 5 hoặc đâm Pháo tuyến đáy mượn quân làm ngòi để khóa chết Tướng trong cung.',
    fen: '3ak4/4a4/9/9/9/9/3C5/5R3/9/4K4 w - - 0 1',
  },
  {
    id: 'trung-phao-sat',
    title: 'Trùng Pháo (Pháo Chồng Chiếu Bí)',
    hanzi: '重砲',
    difficulty: 'Cơ bản',
    category: 'Sát pháp',
    description:
      'Hai khẩu Pháo xếp thẳng hàng trên cùng một trục dọc hoặc ngang: Pháo trước làm ngòi cho Pháo sau chiếu chết Tướng.',
    hint: 'Chuyển Pháo vào trục trung tâm thẳng hàng với Pháo còn lại và Tướng Đen để tạo thế Trùng Pháo.',
    fen: '3ak4/9/3a5/9/4C4/9/3C5/5R3/9/3K5 w - - 0 1',
  },
  {
    id: 'thien-dia-phao',
    title: 'Thiên Địa Pháo (Pháo Trời Đất)',
    hanzi: '天地砲',
    difficulty: 'Trung cấp',
    category: 'Sát pháp',
    description:
      'Một Pháo chiếm trung lộ (Thiên Pháo) và một Pháo đánh tuyến đáy (Địa Pháo) tạo gọng kìm hai chiều bóp nghẹt Cửu cung.',
    hint: 'Khóa trung lộ bằng Thiên Pháo, đồng thời đưa Địa Pháo xuống tuyến đáy phối hợp Xe kết liễu.',
    fen: '3ak4/4a4/4b4/9/9/2R6/4C4/C8/9/5K3 w - - 0 1',
  },
  {
    id: 'ngoa-tao-ma',
    title: 'Ngọa Tào Mã (Mã Nằm Chuồng)',
    hanzi: '臥槽馬',
    difficulty: 'Cơ bản',
    category: 'Sát pháp',
    description:
      'Mã nhảy vào điểm Ngọa Tào (cách góc Cửu cung một ô) vừa chiếu Tướng vừa khóa lộ, mở đường cho Xe thọc thẳng vào cung.',
    hint: 'Nhảy Mã vào vị trí Ngọa Tào (cột 7 hàng 3) chiếu ép Tướng xuất cung rồi dùng Xe dứt điểm.',
    fen: '3ak4/4a4/4b4/9/5N3/9/6R2/9/9/3K5 w - - 0 1',
  },
  {
    id: 'quai-giac-ma',
    title: 'Quải Giác Mã (Mã Treo Góc Cung)',
    hanzi: '掛角馬',
    difficulty: 'Trung cấp',
    category: 'Sát pháp',
    description:
      'Mã treo ngay góc trên Cửu cung vừa chiếu tướng vừa chặn hai đường thoát, phối hợp cùng Xe tạo đòn sát cục không thể đỡ.',
    hint: 'Đưa Mã chiếm góc Cửu cung chiếu tướng, buộc Tướng Đen di chuyển vào tầm bắn của Xe Đỏ.',
    fen: '4k4/4a4/3a5/4N4/9/9/3R5/9/9/5K3 w - - 0 1',
  },
  {
    id: 'bat-giac-ma',
    title: 'Bát Giác Mã (Mã Bát Giác)',
    hanzi: '八角馬',
    difficulty: 'Trung cấp',
    category: 'Sát pháp',
    description:
      'Mã đứng ở vị trí chéo với Tướng Đen (góc đối diện trong Cửu cung) khóa kín bốn hướng, chỉ cần Xe hoặc Tướng hỗ trợ là bí ngay.',
    hint: 'Giữ Mã ở điểm Bát Giác khóa Tướng ở góc cung, đưa Xe chiếu dọc trục biên để sát cục.',
    fen: '5k3/4a4/3N5/9/9/9/4R4/9/9/3K5 w - - 0 1',
  },
  {
    id: 'phao-nien-dan-sa',
    title: 'Pháo Niên Đan Sa (Pháo Lăn Đáy)',
    hanzi: '砲碾丹砂',
    difficulty: 'Trung cấp',
    category: 'Sát pháp',
    description:
      'Xe và Pháo phối hợp ăn dần quân bảo vệ trên tuyến đáy trong khi Tướng đối phương bị ghim chặt không thể nhúc nhích.',
    hint: 'Dùng Xe chiếu rút liên hoàn rồi mở đường cho Pháo quét sạch hàng phòng ngự tuyến đáy.',
    fen: '2baka3/9/4b4/9/9/9/3R5/3C5/9/4K4 w - - 0 1',
  },
  {
    id: 'nhi-quy-phach-mon',
    title: 'Nhị Quỷ Phách Môn (Hai Quỷ Gõ Cửa)',
    hanzi: '二鬼拍門',
    difficulty: 'Trung cấp',
    category: 'Sát pháp',
    description:
      'Hai quân Tốt cao đứng kẹp hai bên cửa Cửu cung kết hợp Xe hoặc Pháo ép nghẹt toàn bộ hàng phòng thủ của đối phương.',
    hint: 'Tận dụng cặp Tốt áp sát hai cánh Cửu cung kết hợp Xe đâm thẳng vào trung tâm.',
    fen: '3aka3/3P1P3/9/9/9/9/3R5/9/9/3K5 w - - 0 1',
  },
  {
    id: 'dai-dao-oan-tam',
    title: 'Đại Đao Oản Tâm (Đao Khoét Tim)',
    hanzi: '大刀剜心',
    difficulty: 'Cao cấp',
    category: 'Sát pháp',
    description:
      'Đòn phế Xe kinh điển chém thẳng vào trung Sĩ ngay trước mặt Tướng địch, phá tan phòng tuyến để song quân còn lại dứt điểm.',
    hint: 'Mạnh dạn chém Xe vào trung Sĩ (có Pháo hoặc Tốt trợ công) để mở toang Cửu cung!',
    fen: '2bak4/4a4/4b4/3P5/9/4R4/4C4/9/9/3K5 w - - 0 1',
  },
  {
    id: 'song-ma-am-tuyen',
    title: 'Song Mã Ẩm Tuyền (Hai Ngựa Uống Suối)',
    hanzi: '雙馬飲泉',
    difficulty: 'Cao cấp',
    category: 'Sát pháp',
    description:
      'Hai chú Mã luân phiên nhảy vào hai bên Cửu cung tạo mạng lưới khống chế chéo kín như bưng, bức tử Tướng đối phương.',
    hint: 'Đưa một Mã vào vị trí Ngọa Tào và Mã còn lại treo góc cung (Quải Giác) khóa kín đường thoát.',
    fen: '4k4/4a4/9/3N1N3/9/9/9/9/9/3K5 w - - 0 1',
  },

  // =========================================================================
  // NHÓM 2: 12 TÀN CUỘC THỰC CHIẾN CƠ BẢN & CAO CẤP
  // =========================================================================
  {
    id: 'don-xe-pha-song-si',
    title: 'Đơn Xe Khéo Thắng Song Sĩ',
    hanzi: '單車勝雙士',
    difficulty: 'Cơ bản',
    category: 'Thực chiến',
    description:
      'Bài học nền tảng của mọi kỳ thủ: Dùng Xe kết hợp mặt Tướng khống chế trục giữa để tách rời và tiêu diệt cặp Sĩ.',
    hint: 'Đưa Tướng chiếm trục giữa (lộ 5), ép Sĩ rời trung tâm rồi bắt lẻ hoặc chiếu bí ở đáy.',
    fen: '3a1k3/4a4/9/9/9/9/4R4/9/9/4K4 w - - 0 1',
  },
  {
    id: 'don-xe-pha-song-tuong',
    title: 'Đơn Xe Khéo Thắng Song Tượng',
    hanzi: '單車勝雙象',
    difficulty: 'Cơ bản',
    category: 'Thực chiến',
    description:
      'Khống chế trung tâm bằng mặt Tướng, dùng Xe chiếm điểm giao cắt làm tê liệt sự liên kết của cặp Tượng rồi tiêu diệt từng quân.',
    hint: 'Chiếm trục 5 bằng Tướng Đỏ, dùng Xe đe dọa Tượng biên buộc Đen phải phá vỡ liên kết Song Tượng.',
    fen: '2b1k4/9/4b4/9/9/9/4R4/9/9/3K5 w - - 0 1',
  },
  {
    id: 'don-xe-pha-si-tuong-toan',
    title: 'Đơn Xe Phá Sĩ Tượng Toàn (Kinh điển)',
    hanzi: '單車破士象全',
    difficulty: 'Cao cấp',
    category: 'Thực chiến',
    description:
      'Trường hợp ngoại lệ nổi tiếng: Khi Sĩ Tượng Đen đứng sai đội hình (khuyết liên kết), Đơn Xe có thể chớp thời cơ phá tan Sĩ Tượng toàn.',
    hint: 'Lập tức chiếm tuyến đáy hoặc trục giữa trước khi Đen kịp thu Tượng về liên kết bảo vệ nhau.',
    fen: '2b1ka3/4a4/8b/9/9/9/3R5/9/9/4K4 w - - 0 1',
  },
  {
    id: 'ma-kheo-thang-don-si',
    title: 'Đơn Mã Khéo Thắng Đơn Sĩ',
    hanzi: '單馬擒王',
    difficulty: 'Trung cấp',
    category: 'Thực chiến',
    description:
      'Nghệ thuật điều Mã tinh tế kết hợp Tướng trợ công (Bạch Kiểm Tướng) để bắt Sĩ hoặc ép Tướng Đen vào thế khốn bí.',
    hint: 'Đưa Tướng Đỏ chiếm trục 4 tạo thế đối mặt, dùng Mã kiểm soát các ô chéo của Sĩ Đen.',
    fen: '4k4/4a4/9/9/9/4N4/9/9/9/3K5 w - - 0 1',
  },
  {
    id: 'phao-si-thang-song-si',
    title: 'Pháo Sĩ Khéo Thắng Song Sĩ',
    hanzi: '砲仕勝雙士',
    difficulty: 'Trung cấp',
    category: 'Thực chiến',
    description:
      'Tàn cuộc Pháo kinh điển: Phải có ít nhất một Sĩ làm ngòi cho Pháo hoặc mượn mặt Tướng khóa chặt Song Sĩ đối phương.',
    hint: 'Đưa Tướng và Sĩ Đỏ phối hợp trục giữa, dùng Pháo ghim chặt Tướng Đen để bắt Sĩ hoặc ép bí.',
    fen: '3ak4/4a4/9/9/9/9/3C5/9/4A4/3K5 w - - 0 1',
  },
  {
    id: 'cao-binh-thang-don-si',
    title: 'Cao Binh Khéo Thắng Đơn Sĩ',
    hanzi: '高兵勝單士',
    difficulty: 'Cơ bản',
    category: 'Thực chiến',
    description:
      'Một quân Binh cao (chưa lụt xuống đáy) phối hợp với mặt Tướng hoàn toàn đủ sức bắt chết Đơn Sĩ hoặc ép Tướng địch hết nước đi.',
    hint: 'Đưa Tướng kiểm soát trục giữa, giữ Binh ở hàng 2–3 không vội tiến đáy để ép Sĩ phải bỏ vị trí.',
    fen: '4k4/4a4/3P5/9/9/9/9/9/9/3K5 w - - 0 1',
  },
  {
    id: 'song-binh-thang-song-si',
    title: 'Song Binh Khéo Thắng Song Sĩ',
    hanzi: '雙兵勝雙士',
    difficulty: 'Trung cấp',
    category: 'Thực chiến',
    description:
      'Hai quân Binh cao phối hợp nhịp nhàng đánh vỗ mặt vào trung cung, chia cắt cặp Sĩ phòng thủ của bên Hậu.',
    hint: 'Giữ ít nhất một Binh ở hàng 2–3 áp sát cung, dùng Binh kia kết hợp mặt Tướng ép Sĩ tách đôi.',
    fen: '3ak4/4a4/2P2P3/9/9/9/9/9/9/4K4 w - - 0 1',
  },
  {
    id: 'xe-binh-thang-xe-don-si',
    title: 'Xe Binh Thắng Xe Đơn Sĩ',
    hanzi: '車兵勝車單士',
    difficulty: 'Cao cấp',
    category: 'Thực chiến',
    description:
      'Thế tàn cuộc Xe – Binh cực kỳ hay gặp trong giải đấu đỉnh cao: Khéo léo dẫn Binh vào hoa tâm buộc Xe Đen phải đổi quân hoặc chịu sát.',
    hint: 'Đẩy Binh áp sát Cửu cung với sự yểm trợ của Xe và Tướng, tránh để Xe Đen chiếu rút bắt Binh.',
    fen: '3ak4/9/4P4/3R5/9/9/9/5r3/9/3K5 w - - 0 1',
  },
  {
    id: 'ma-binh-thang-song-si',
    title: 'Mã Binh Khéo Thắng Song Sĩ',
    hanzi: '馬兵勝雙士',
    difficulty: 'Trung cấp',
    category: 'Thực chiến',
    description:
      'Sự kết hợp mềm dẻo giữa Mã và Binh cao dễ dàng phá vỡ hàng phòng thủ Song Sĩ mà không cần phế quân.',
    hint: 'Đưa Binh xuống hàng 2 khóa góc cung, dùng Mã nhảy Ngọa Tào hoặc Quải Giác phối hợp dứt điểm.',
    fen: '3ak4/4a4/3P5/9/4N4/9/9/9/9/4K4 w - - 0 1',
  },
  {
    id: 'phao-binh-thang-song-tuong',
    title: 'Pháo Binh Khéo Thắng Song Tượng',
    hanzi: '砲兵勝雙象',
    difficulty: 'Trung cấp',
    category: 'Thực chiến',
    description:
      'Dùng Pháo khóa chặt Tướng và Tượng trung tâm, kết hợp Binh cao tiến công chia cắt cặp Tượng phòng thủ.',
    hint: 'Đặt Pháo vào trung lộ ghim Tượng giữa, điều Binh qua trục 4 hoặc 6 để phá tan liên kết.',
    fen: '2b1k4/9/4b4/3P5/9/9/2C6/9/4A4/4K4 w - - 0 1',
  },
  {
    id: 'phao-ma-thang-si-tuong-toan',
    title: 'Pháo Mã Sĩ Thắng Sĩ Tượng Toàn',
    hanzi: '砲馬勝士象全',
    difficulty: 'Cao cấp',
    category: 'Thực chiến',
    description:
      'Nghệ thuật phối hợp Pháo – Mã đỉnh cao trong tàn cuộc: Mượn ngòi Pháo và bước nhảy Mã khóa chặt cặp Sĩ Tượng bền.',
    hint: 'Đưa Pháo vào trung lộ cố định Sĩ, điều Mã linh hoạt sang cánh yếu để đe dọa bắt Tượng hoặc chiếu bí.',
    fen: '2bak4/4a4/4b4/9/3N5/9/4C4/9/4A4/4K4 w - - 0 1',
  },
  {
    id: 'phao-ma-tot-song-si-tuong',
    title: 'Pháo Mã Tốt Thắng Sĩ Tượng Toàn',
    hanzi: '砲馬兵破士象',
    difficulty: 'Cao cấp',
    category: 'Thực chiến',
    description:
      'Thế tàn cuộc tấn công toàn diện: Pháo đầu, Mã linh hoạt và Tốt cao vượt sông xuyên thủng toàn bộ tuyến phòng thủ Sĩ Tượng bền.',
    hint: 'Giữ Pháo khống chế trung lộ, điều Mã về vị trí Ngọa Tào hoặc Quải Giác kết hợp Tốt áp sát Cửu cung.',
    fen: '2bak4/4a4/4b4/3P5/9/2N6/4C4/9/9/3K5 w - - 0 1',
  },

  // =========================================================================
  // NHÓM 3: 11 DANH CUỘC & CỜ THẾ GIANG HỒ BẤT HỦ
  // =========================================================================
  {
    id: 'that-tinh-tu-hoi',
    title: 'Thất Tinh Tụ Hội',
    hanzi: '七星聚會',
    difficulty: 'Kinh điển',
    category: 'Cờ thế',
    description:
      'Đệ nhất kỳ cuộc trong Tứ đại danh cuộc giang hồ. Hai bên giằng co sinh tử với hàng loạt nước chiếu rút và phế quân sâu sắc.',
    hint: 'Tính toán kỹ trước khi tấn Tốt hoặc xuất Xe — một nước sai sẽ bị hai Tốt đáy và Xe Đen phản sát ngay!',
    fen: '4k4/3P5/4P4/8R/2b6/9/1r3p3/5C3/3p1p3/4K4 w - - 0 1',
  },
  {
    id: 'da-ma-thao-dien',
    title: 'Dã Mã Tháo Điền (Ngựa Hoang Dẫm Ruộng)',
    hanzi: '野馬操田',
    difficulty: 'Kinh điển',
    category: 'Cờ thế',
    description:
      'Một trong Tứ đại danh cuộc cổ điển: Chú Mã đơn độc của bên Tiên phải tung hoành cản bước Xe và bầy Tốt Đen hung hãn.',
    hint: 'Khéo léo phối hợp Xe – Mã – Tốt để vừa chiếu chặn nhịp phản sát của Đen, vừa tìm đường hòa hoặc thắng.',
    fen: '3ak4/4a4/4b4/4P4/2b6/2N6/3R5/3r5/3p1p3/4K4 w - - 0 1',
  },
  {
    id: 'khau-dan-hang-long',
    title: 'Khâu Dẫn Hàng Long (Giun Đất Bắt Rồng)',
    hanzi: '蚯蚓降龍',
    difficulty: 'Kinh điển',
    category: 'Cờ thế',
    description:
      'Danh cuộc thứ ba trong Tứ đại danh cuộc: Hai quân Binh nhỏ bé (ví như giun đất) khéo léo khắc chế cặp Xe hùng mạnh của đối phương.',
    hint: 'Giữ vững cấu trúc Song Binh áp cung kết hợp Xe phòng thủ tuyến đáy, không để Xe Đen xuyên phá.',
    fen: '3aka3/3P1P3/4b4/9/9/9/1r5r1/3R5/4A4/4K4 w - - 0 1',
  },
  {
    id: 'thien-ly-doc-hanh',
    title: 'Thiên Lý Độc Hành (Ngàn Dặm Độc Hành)',
    hanzi: '千里獨行',
    difficulty: 'Kinh điển',
    category: 'Cờ thế',
    description:
      'Lấy điển tích Quan Vũ qua 5 ải chém 6 tướng: Một quân Xe (hoặc Tốt) Đỏ đơn độc vượt qua tầng tầng quân địch để đoạt thủ cấp Tướng Đen.',
    hint: 'Tạo chuỗi nước chiếu liên hoàn không cho Đen kịp ra đòn sát cục trước ở tuyến đáy.',
    fen: '3ak4/4a4/4b4/3R5/9/9/3p1p3/2r1C4/4A4/4K4 w - - 0 1',
  },
  {
    id: 'don-ky-cuu-chu',
    title: 'Đơn Kỵ Cứu Chủ (Triệu Tử Long Cứu Chúa)',
    hanzi: '單騎救主',
    difficulty: 'Kinh điển',
    category: 'Cờ thế',
    description:
      'Thế cờ lấy cảm hứng từ Triệu Vân một ngựa xông pha Trường Bản: Chú Mã Đỏ liên tục chiếu tướng phá vây cứu nguy cho Tướng nhà.',
    hint: 'Tận dụng những nước nhảy Mã chiếu tướng liên hoàn kết hợp Xe tạo thế phản sát bất ngờ.',
    fen: '4k4/4a4/4b4/5N3/9/3R5/2r6/3p1p3/4A4/3K5 w - - 0 1',
  },
  {
    id: 'hoa-thieu-lien-doanh',
    title: 'Hỏa Thiêu Liên Doanh (Lửa Đốt Trại)',
    hanzi: '火燒連營',
    difficulty: 'Cao cấp',
    category: 'Cờ thế',
    description:
      'Thế cờ phế quân liên tiếp đầy ngoạn mục: Hai khẩu Pháo và Xe Đỏ liên hoàn đánh thẳng vào trung cung như ngọn lửa lan nhanh.',
    hint: 'Tính toán chuỗi nước phế Xe – chiếu Pháo liên tiếp để không cho Đen cơ hội phản công.',
    fen: '2bak4/4a4/4b4/9/2R6/4C4/4C4/2r6/3p1p3/4K4 w - - 0 1',
  },
  {
    id: 'dai-pha-dong-quan',
    title: 'Đại Phá Đồng Quan',
    hanzi: '大破潼關',
    difficulty: 'Cao cấp',
    category: 'Cờ thế',
    description:
      'Cờ thế giang hồ đặc sắc với thế công bằng Song Xe – Pháo đập tan thành trì phòng ngự kiên cố trước khi Đen kịp sát cục.',
    hint: 'Tập trung hỏa lực vào cánh phải Cửu cung Đen, ưu tiên các nước chiếu bắt buộc.',
    fen: '3ak4/4a4/4b4/2R6/5R3/4C4/9/1r2p4/3p5/4K4 w - - 0 1',
  },
  {
    id: 'khong-minh-ta-tien',
    title: 'Khổng Minh Tá Tiễn (Thuyền Cỏ Mượn Tên)',
    hanzi: '孔明借箭',
    difficulty: 'Cao cấp',
    category: 'Cờ thế',
    description:
      'Mượn chính quân của đối phương làm ngòi Pháo để tung ra đòn chiếu sát ngoạn mục — đậm chất trí tuệ của cờ thế cổ truyền.',
    hint: 'Quan sát kỹ các quân Đen đứng trên trục 5 và tuyến đáy để mượn làm ngòi Pháo chiếu bí.',
    fen: '3aka3/9/4b4/3c5/9/4N4/4C4/4C4/3p5/4K4 w - - 0 1',
  },
  {
    id: 'tam-anh-chien-lu-bo',
    title: 'Tam Anh Chiến Lữ Bố',
    hanzi: '三英戰呂布',
    difficulty: 'Cao cấp',
    category: 'Cờ thế',
    description:
      'Ba quân Xe – Pháo – Mã của bên Tiên hợp lực vây hãm cỗ Xe đơn độc cực mạnh cùng phòng tuyến Sĩ Tượng của đối phương.',
    hint: 'Phối hợp chặt chẽ cả ba quân Xe – Pháo – Mã khóa đường rút của Tướng Đen trước khi tung đòn quyết định.',
    fen: '2bak4/4a4/4b4/2N6/4R4/4C4/9/3r5/9/3K5 w - - 0 1',
  },
  {
    id: 'dap-tuyet-tam-mai',
    title: 'Đạp Tuyết Tầm Mai (Đạp Tuyết Tìm Mai)',
    hanzi: '踏雪尋梅',
    difficulty: 'Trung cấp',
    category: 'Cờ thế',
    description:
      'Thế cờ tao nhã và sắc bén: Chú Mã nhảy những bước thanh thoát kết hợp Pháo – Binh mở đường sát cục tuyệt đẹp.',
    hint: 'Dùng Binh dẫn đường mở lộ cho Mã nhảy vào góc Cửu cung, phối hợp Pháo chiếu bí.',
    fen: '3ak4/4a4/3P5/9/5N3/2C6/9/5r3/3p5/4K4 w - - 0 1',
  },
  {
    id: 'lao-tot-suu-son',
    title: 'Lão Tốt Sưu Sơn (Tốt Già Lục Núi)',
    hanzi: '老卒搜山',
    difficulty: 'Trung cấp',
    category: 'Cờ thế',
    description:
      'Đề cao sức mạnh kỳ diệu của những quân Binh đã vượt sông: Ba quân Binh phối hợp cùng Pháo vây bắt Tướng Đen ngay trong cung.',
    hint: 'Đẩy Binh lần lượt khóa từng ô trong Cửu cung, dùng Pháo ghim chặt đường chạy của Tướng Đen.',
    fen: '3ak4/2P2P3/4P4/9/9/9/2C6/9/4r4/3K5 w - - 0 1',
  },
];
