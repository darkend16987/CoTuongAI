import { Puzzle } from '@/types/puzzle';

/**
 * Curated Xiangqi Puzzle Database
 * Includes classic endgame compositions (Cờ Thế) and checkmate puzzles.
 * FEN uses standard Xiangqi notation: uppercase = Red, lowercase = Black
 * Red plays from bottom (rows 7-9), Black from top (rows 0-2)
 * Solution moves alternate: Player move, Opponent response, Player move, ...
 */

export const PUZZLES: Puzzle[] = [
    // ============ EASY: Chiếu hết trong 1-2 nước ============
    {
        id: 'easy-01',
        title: 'Xe chiếu hết',
        description: 'Dùng Xe để chiếu hết trong 1 nước. Hãy tìm vị trí chiếu không thể chạy.',
        difficulty: 'easy',
        fen: '3ak4/4a4/9/9/9/9/9/9/4R4/4K4 w - - 0 1',
        solution: ['e1e0'],
        hints: [
            'Xe cần đi đến hàng cuối cùng.',
            'Chiếu vào Tướng đen, Sĩ không thể chắn.'
        ],
        explanation: 'Xe tiến lên hàng cuối chiếu hết. Tướng đen bị kẹt bởi 2 Sĩ của chính mình, không có nước thoát.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-02',
        title: 'Pháo đôi chiếu hết',
        description: 'Hai Pháo phối hợp chiếu hết trong 1 nước.',
        difficulty: 'easy',
        fen: '3aka3/9/4C4/9/9/9/9/9/9/3CK4 w - - 0 1',
        solution: ['d0d0'],
        hints: [
            'Một Pháo dùng Pháo kia làm lồng.',
            'Pháo phía dưới bắn lên.'
        ],
        explanation: 'Pháo dùng Pháo kia làm "lồng" để chiếu hết. Đây là thế "Song Pháo" kinh điển.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-03',
        title: 'Mã chiếu hết',
        description: 'Mã nhảy vào vị trí chiếu bí tướng đen.',
        difficulty: 'easy',
        fen: '4k4/4a4/3a5/9/3N5/9/9/9/9/4K4 w - - 0 1',
        solution: ['d5e3'],
        hints: [
            'Mã cần nhảy vào vị trí chiếu Tướng.',
            'Tướng đen bị Sĩ chặn đường thoát.'
        ],
        explanation: 'Mã nhảy vào vị trí chiếu Tướng đen. Sĩ của đen chắn hết các đường thoát, tạo thế chiếu hết.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-04',
        title: 'Xe Pháo phối hợp',
        description: 'Dùng Xe và Pháo phối hợp chiếu hết trong 1 nước.',
        difficulty: 'easy',
        fen: '3ak4/4a4/4C4/9/9/9/9/9/9/R3K4 w - - 0 1',
        solution: ['a0a9'],
        hints: [
            'Xe cần đến vị trí chiếu tướng.',
            'Pháo đang canh sẵn ở cột giữa.'
        ],
        explanation: 'Xe tiến lên hàng cuối chiếu Tướng. Tướng đen không thể chạy vì Pháo đang khống chế cột giữa.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-05',
        title: 'Tốt chiếu hết',
        description: 'Quân Tốt nhỏ bé nhưng có thể chiếu hết!',
        difficulty: 'easy',
        fen: '3k5/9/4P4/9/9/9/9/9/9/4K4 w - - 0 1',
        solution: ['e7d9'],
        hints: [
            'Tốt đã qua sông, có thể đi ngang.',
            'Tiến Tốt vào sát Tướng đen.'
        ],
        explanation: 'Tốt qua sông tiến vào chiếu hết Tướng đen. Tướng đen bị kẹt không có đường thoát.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-06',
        title: 'Xe bắt đáy',
        description: 'Di chuyển Xe vào hàng cuối để chiếu hết.',
        difficulty: 'easy',
        fen: '4k4/4a4/4a4/9/9/9/9/9/R8/4K4 w - - 0 1',
        solution: ['a1a9'],
        hints: [
            'Xe đi thẳng lên hàng đáy đối phương.',
            'Tướng đen không thể di chuyển do Sĩ cản.'
        ],
        explanation: 'Xe xông vào hàng đáy chiếu Tướng. 2 Sĩ đen chặn hết đường đi của Tướng, tạo thế "bắt đáy" kinh điển.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-07',
        title: 'Song Xe chiếu hết',
        description: 'Hai Xe phối hợp chiếu hết trong 2 nước.',
        difficulty: 'easy',
        fen: '3k5/9/9/9/9/9/9/9/R3R4/4K4 w - - 0 1',
        solution: ['a1a9', 'd9e9', 'e1e9'],
        hints: [
            'Một Xe chiếu trước, ép Tướng đen sang bên.',
            'Xe còn lại chiếu hết.'
        ],
        explanation: 'Xe thứ nhất chiếu ép Tướng đen sang bên, Xe thứ hai chiếu hết. Đây là thế "Song Xa" kinh điển.',
        playerSide: 'red',
        category: 'Chiếu hết 2 nước'
    },
    {
        id: 'easy-08',
        title: 'Pháo chiếu',
        description: 'Pháo dùng quân đối phương làm lồng để chiếu hết.',
        difficulty: 'easy',
        fen: '3aka3/9/9/9/9/9/9/9/C8/4K4 w - - 0 1',
        solution: ['a1a9'],
        hints: [
            'Pháo cần có quân "lồng" để ăn.',
            'Sĩ đen chính là quân lồng tuyệt vời.'
        ],
        explanation: 'Pháo bay qua Sĩ đen (dùng Sĩ làm "lồng") chiếu hết Tướng. Sĩ còn lại không thể chắn.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },

    // ============ MEDIUM: Chiếu hết trong 3-4 nước ============
    {
        id: 'med-01',
        title: 'Xe Mã lạnh lùng',
        description: 'Phối hợp Xe và Mã chiếu hết trong 3 nước.',
        difficulty: 'medium',
        fen: '3ak4/4a4/9/9/2N6/9/9/9/4R4/4K4 w - - 0 1',
        solution: ['c5d3', 'd0e0', 'e1e0'],
        hints: [
            'Mã cần nhảy vào vị trí đe dọa.',
            'Ép Tướng đen di chuyển rồi Xe chiếu hết.',
            'Mã hỗ trợ Xe từ xa.'
        ],
        explanation: 'Mã nhảy vào vị trí chiến lược ép Tướng chạy, sau đó Xe xông vào chiếu hết. Xe Mã phối hợp nhịp nhàng.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-02',
        title: 'Pháo Mã uy lực',
        description: 'Pháo và Mã phối hợp tấn công cung Tướng.',
        difficulty: 'medium',
        fen: '4k4/4a4/3a5/4N4/9/9/9/4C4/9/4K4 w - - 0 1',
        solution: ['e6e3', 'e0d0', 'e2e0'],
        hints: [
            'Mã đi vào vị trí khống chế vùng cung.',
            'Sau khi Tướng đen chạy, Pháo chiếu hết.',
            'Mã là quân lồng cho Pháo!'
        ],
        explanation: 'Mã nhảy vào cung ép Tướng chạy, rồi Pháo dùng Mã làm "lồng" chiếu hết. Pháo Mã là bộ đôi cực kỳ nguy hiểm.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-03',
        title: 'Đôi Xe áp sát',
        description: 'Hai Xe phối hợp chiếu hết liên hoàn.',
        difficulty: 'medium',
        fen: '3k5/4a4/9/9/9/9/9/9/R2R5/4K4 w - - 0 1',
        solution: ['d1d9', 'd0e0', 'a1a9'],
        hints: [
            'Một Xe chiếu trước trên hàng ngang.',
            'Ép Tướng đen chạy ra.',
            'Xe còn lại xông vào hàng đáy chiếu hết.'
        ],
        explanation: 'Xe đầu chiếu ép Tướng chạy sang bên, Xe thứ hai bắt đáy chiếu hết. "Đôi Xe áp sát" là thế cờ kinh điển.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-04',
        title: 'Kỵ Mã nhập cung',
        description: 'Mã tấn công sâu vào cung Tướng đen.',
        difficulty: 'medium',
        fen: '3ak4/4a4/9/3N5/9/9/9/R8/9/4K4 w - - 0 1',
        solution: ['d6e8', 'e0d0', 'a2a9'],
        hints: [
            'Mã nhảy vào sát cung Tướng đen.',
            'Buộc Tướng đen phải di chuyển.',
            'Xe chiếu hết ở hàng cuối.'
        ],
        explanation: 'Mã nhập cung chiếu Tướng, ép Tướng chạy rồi Xe xông vào hàng đáy chiếu hết. Mã đóng vai trò "mở đường" cho Xe.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-05',
        title: 'Pháo đáy chiếu hết',
        description: 'Pháo phối hợp với Tốt để chiếu hết.',
        difficulty: 'medium',
        fen: '3k5/9/4P4/9/9/9/9/9/C8/4K4 w - - 0 1',
        solution: ['e7e8', 'd9e9', 'a1a9'],
        hints: [
            'Tiến Tốt để tạo thế chiếu.',
            'Ép Tướng đen di chuyển.',
            'Pháo dùng Tốt làm lồng chiếu hết!'
        ],
        explanation: 'Tốt tiến chiếu, ép Tướng chạy, rồi Pháo bay qua Tốt (dùng Tốt làm lồng) chiếu hết. Tốt nhỏ nhưng tạo thế lớn!',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-06',
        title: 'Xe Pháo phối hợp',
        description: 'Xe và Pháo tạo thế chiếu hết liên hoàn.',
        difficulty: 'medium',
        fen: '4k4/4a4/4a4/9/9/9/9/4C4/9/R3K4 w - - 0 1',
        solution: ['a0a9', 'e0d0', 'e2d2'],
        hints: [
            'Xe xông vào hàng đáy chiếu.',
            'Tướng đen bị ép chạy sang bên.',
            'Pháo theo sau chiếu hết.'
        ],
        explanation: 'Xe chiếu ép Tướng sang bên, Pháo dùng Sĩ đen làm lồng chiếu hết trên cột mới. Phối hợp Xe Pháo tinh tế.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-07',
        title: 'Mã hậu pháo',
        description: 'Mã và Pháo tạo thế chiếu hết phức tạp.',
        difficulty: 'medium',
        fen: '3k5/4a4/9/9/3N5/9/9/4C4/9/4K4 w - - 0 1',
        solution: ['d5c3', 'd0d1', 'e2e0'],
        hints: [
            'Mã chiếu ở vị trí đặc biệt.',
            'Buộc Tướng đen phải chạy đúng hướng.',
            'Pháo chiếu hết với Mã làm lồng.'
        ],
        explanation: 'Mã chiếu ép Tướng, rồi Pháo lợi dụng vị trí Mã làm lồng để chiếu hết. Thế "Mã Hậu Pháo" kinh điển.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-08',
        title: 'Trùng Pháo',
        description: 'Hai Pháo cùng cột tạo sức mạnh khủng khiếp.',
        difficulty: 'medium',
        fen: '3aka3/9/9/9/9/9/9/4C4/9/3CK4 w - - 0 1',
        solution: ['d0d8', 'e0d0', 'e2d2'],
        hints: [
            'Pháo dưới xông lên chiếu.',
            'Dùng Sĩ đen làm lồng.',
            'Pháo trên theo hỗ trợ.'
        ],
        explanation: 'Pháo đầu chiếu dùng Sĩ làm lồng, ép Tướng chạy. Pháo thứ hai chiếu hết. Trùng Pháo uy lực vô song.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },

    // ============ HARD: Thế cờ phức tạp, 4+ nước ============
    {
        id: 'hard-01',
        title: 'Thiết Môn Thuyên',
        description: 'Pháo chiếu hết bằng cách "khóa cửa sắt" — thế cờ kinh điển trong cờ tướng.',
        difficulty: 'hard',
        fen: '3ak4/4a4/4b4/R4N3/9/9/9/4C4/9/4K4 w - - 0 1',
        solution: ['a6a9', 'e9d9', 'f6e8', 'd0e0', 'e2e7'],
        hints: [
            'Xe chiếu trước, ép Tướng chạy.',
            'Mã nhảy vào cung khống chế.',
            'Pháo cuối cùng "khóa cửa sắt"!',
            'Tượng đen trở thành điểm yếu.'
        ],
        explanation: 'Xe chiếu ép Tướng, Mã nhập cung khống chế, cuối cùng Pháo dùng Tượng đen làm lồng chiếu hết. "Thiết Môn Thuyên" — cửa sắt đã đóng!',
        playerSide: 'red',
        category: 'Thế cờ kinh điển'
    },
    {
        id: 'hard-02',
        title: 'Bạch Mã Hiến Thư',
        description: 'Mã hy sinh tạo cơ hội cho Pháo chiếu hết — cần 5 nước.',
        difficulty: 'hard',
        fen: '3ak4/4a4/9/4N4/9/9/9/9/4C4/4K4 w - - 0 1',
        solution: ['e6d8', 'e9d9', 'e1e7', 'd0e0', 'e7e0'],
        hints: [
            'Mã hy sinh! Nhảy vào chiếu.',
            'Khi Tướng đen ăn Mã...',
            'Pháo có đường chiếu hết!',
            'Đây là chiến thuật "hy sinh quân".'
        ],
        explanation: '"Bạch Mã Hiến Thư" — Mã hy sinh mình để mở đường cho Pháo. Sau khi Sĩ ăn Mã, Pháo có đường thẳng chiếu Tướng. Chiến thuật hy sinh quân để thắng.',
        playerSide: 'red',
        category: 'Thế cờ kinh điển'
    },
    {
        id: 'hard-03',
        title: 'Hải Để Lao Nguyệt',
        description: 'Xe lặn sâu vào đáy bàn cờ tìm Tướng — thế "Mò trăng đáy biển".',
        difficulty: 'hard',
        fen: '4k4/4a4/3a5/9/9/9/2N6/9/R8/4K4 w - - 0 1',
        solution: ['c3d1', 'e0d0', 'a1a9', 'd0d1', 'a9d9'],
        hints: [
            'Mã nhảy trước để ép Tướng.',
            'Tướng đen buộc phải chạy sang cạnh.',
            'Xe lặn sâu vào hàng đáy!',
            '"Mò trăng đáy biển" để chiếu hết.'
        ],
        explanation: 'Mã ép Tướng chạy, rồi Xe xông vào hàng đáy. Tướng đen bị kẹt ở góc, Xe chiếu hết bằng cách đuổi theo đến tận cùng. "Hải Để Lao Nguyệt" — mò trăng đáy biển!',
        playerSide: 'red',
        category: 'Thế cờ kinh điển'
    },
    {
        id: 'hard-04',
        title: 'Song Mã ẩm tửu',
        description: 'Hai Mã phối hợp như hai kỵ sĩ uống rượu — uy lực không tưởng.',
        difficulty: 'hard',
        fen: '3ak4/4a4/9/3N5/9/4N4/9/9/9/4K4 w - - 0 1',
        solution: ['d6e8', 'e9d9', 'e4d2', 'd0d1', 'e8d0'],
        hints: [
            'Mã thứ nhất nhập cung chiếu.',
            'Ép Tướng đen di chuyển.',
            'Mã thứ hai tiếp tục chiếu.',
            'Hai Mã thay phiên, Tướng không chạy đâu được!'
        ],
        explanation: 'Hai Mã thay phiên chiếu Tướng đen, tạo thế "Song Mã ẩm tửu". Mỗi Mã chiếu buộc Tướng chạy vào thế kẹt, Mã kia chiếu tiếp. Kỹ thuật phối hợp đỉnh cao.',
        playerSide: 'red',
        category: 'Thế cờ kinh điển'
    },
    {
        id: 'hard-05',
        title: 'Mã Pháo tranh hùng',
        description: 'Mã và Pháo tạo thế tấn công liên hoàn vào cung.',
        difficulty: 'hard',
        fen: '3ak4/4a4/4b4/9/2N6/9/9/4C4/9/4K4 w - - 0 1',
        solution: ['c5d3', 'e9d9', 'd3e1', 'd0e0', 'e2e7'],
        hints: [
            'Mã chiếu ép Tướng chạy sang.',
            'Mã tiếp tục nhảy tạo thế.',
            'Pháo dùng Tượng đen làm lồng.',
            'Chiếu hết bằng "Thiết Môn Thuyên".'
        ],
        explanation: 'Mã chiếu liên tục ép Tướng vào thế khó, rồi Pháo dùng Tượng đối phương làm lồng chiếu hết. Sự kết hợp hoàn hảo giữa Mã (cận chiến) và Pháo (viễn chiến).',
        playerSide: 'red',
        category: 'Thế cờ kinh điển'
    },
    {
        id: 'hard-06',
        title: 'Lão Tốt phá thành',
        description: 'Quân Tốt tưởng chừng yếu ớt nhưng phá vỡ mọi phòng tuyến.',
        difficulty: 'hard',
        fen: '3ak4/4a4/9/9/9/4P4/9/R8/9/4K4 w - - 0 1',
        solution: ['e4e3', 'e0d0', 'e3d3', 'd0e0', 'a2a9'],
        hints: [
            'Tốt tiến dần vào trận địa đối phương.',
            'Tốt đóng vai trò ép Tướng đen di chuyển.',
            'Khi Tướng đen lộ diện, Xe ra tay!',
            'Tốt nhỏ nhưng công lớn.'
        ],
        explanation: 'Tốt tiến chiếu ép Tướng chạy, tạo cơ hội cho Xe xông vào hàng đáy chiếu hết. "Lão Tốt phá thành" — quân nhỏ nhất cũng có thể quyết định ván cờ!',
        playerSide: 'red',
        category: 'Thế cờ chiến thuật'
    },
    {
        id: 'hard-07',
        title: 'Liên Hoàn Mã',
        description: 'Hai Mã tạo thế chiếu liên hoàn, Tướng đen không thoát.',
        difficulty: 'hard',
        fen: '3k5/4a4/9/2N1N4/9/9/9/9/9/4K4 w - - 0 1',
        solution: ['c6d8', 'd9e9', 'e6d8', 'e9d9', 'd8c0'],
        hints: [
            'Mã thứ nhất chiếu từ bên trái.',
            'Tướng đen buộc phải chạy.',
            'Mã thứ hai tiếp chiếu.',
            'Hai Mã luân phiên tạo thế bất khả thoát.'
        ],
        explanation: 'Hai Mã chiếu luân phiên tạo thế "Liên Hoàn Mã". Tướng đen bị dồn vào góc, không có đường thoát. Kỹ thuật Mã nâng cao.',
        playerSide: 'red',
        category: 'Thế cờ kinh điển'
    },
    {
        id: 'hard-08',
        title: 'Pháo trấn trung cung',
        description: 'Pháo chiếm cột giữa, phối hợp Xe tạo chiếu hết.',
        difficulty: 'hard',
        fen: '4k4/4a4/3ab4/9/9/9/9/4C4/9/R3K4 w - - 0 1',
        solution: ['e2e7', 'e0d0', 'a0a9', 'd0c0', 'e7d7'],
        hints: [
            'Pháo chiếm cột giữa tấn công.',
            'Dùng Tượng đen làm lồng!',
            'Xe xông vào hàng đáy.',
            'Phối hợp Xe Pháo hoàn hảo.'
        ],
        explanation: 'Pháo chiếu dùng Tượng/Sĩ đen làm lồng, ép Tướng chạy. Xe bắt đáy, rồi Pháo theo chiếu hết. Phối hợp Xe Pháo trên hai trục tấn công.',
        playerSide: 'red',
        category: 'Thế cờ chiến thuật'
    },
    {
        id: 'hard-09',
        title: 'Hy sinh đổi thế',
        description: 'Hy sinh quân lớn để đạt được chiếu hết — chiến thuật cao cấp.',
        difficulty: 'hard',
        fen: '3ak4/4a4/9/9/2R6/9/9/4N4/4C4/4K4 w - - 0 1',
        solution: ['c5c9', 'e9d9', 'e2d2', 'f9e9', 'e1d3'],
        hints: [
            'Xe hy sinh vào hàng đáy chiếu!',
            'Sĩ đen buộc phải ăn Xe.',
            'Pháo và Mã tiếp tục tấn công.',
            'Mất Xe nhưng được thế chiếu hết!'
        ],
        explanation: 'Xe hy sinh chiếu, Sĩ ăn Xe nhưng mở đường cho Pháo-Mã phối hợp chiếu hết. Hy sinh quân lớn để thắng — triết lý "bỏ nhỏ lấy lớn" trong cờ tướng.',
        playerSide: 'red',
        category: 'Thế cờ chiến thuật'
    },
    {
        id: 'hard-10',
        title: 'Tứ diện Sở ca',
        description: 'Bao vây tứ phía, Tướng đen không còn đường lui — lấy cảm hứng từ trận chiến lịch sử.',
        difficulty: 'hard',
        fen: '3k5/9/4R4/9/2N6/9/9/9/4C4/4K4 w - - 0 1',
        solution: ['e7e9', 'd9d0', 'c5d3', 'd0e0', 'e1e7'],
        hints: [
            'Xe chiếu ép Tướng đen chạy xuống.',
            'Mã nhập cung khống chế.',
            'Pháo chuẩn bị chiếu hết.',
            'Bao vây hoàn toàn!'
        ],
        explanation: 'Xe chiếu ép Tướng chạy, Mã nhảy vào khống chế, Pháo dùng Mã làm lồng chiếu hết. Tướng đen bị bao vây tứ phía như Hạng Vũ ở Cai Hạ — "Tứ diện Sở ca".',
        playerSide: 'red',
        category: 'Thế cờ chiến thuật'
    },
    {
        id: 'hard-11',
        title: 'Xa Pháo lãnh',
        description: 'Xe và Pháo phối hợp "lạnh lùng" chiếu hết trong 5 nước.',
        difficulty: 'hard',
        fen: '3ak4/4a4/3ab4/9/9/9/9/R8/4C4/4K4 w - - 0 1',
        solution: ['a2a9', 'e9d9', 'e1e7', 'd0e0', 'a9e9'],
        hints: [
            'Xe chiếu ở hàng đáy.',
            'Ép Tướng chạy sang cạnh.',
            'Pháo chiếu dùng Tượng làm lồng.',
            'Xe quay lại chiếu hết!'
        ],
        explanation: 'Xe chiếu ép Tướng, Pháo dùng Tượng đen làm lồng chiếu, cuối cùng Xe quay lại chiếu hết. Phối hợp "Xa Pháo lãnh" — lạnh lùng và chính xác.',
        playerSide: 'red',
        category: 'Thế cờ kinh điển'
    },
    {
        id: 'hard-12',
        title: 'Kim Câu Mã',
        description: '"Mã câu vàng" — Mã chiếu ở vị trí đặc biệt mà Tướng không thể thoát.',
        difficulty: 'hard',
        fen: '3k5/4a4/9/9/9/4N4/9/4R4/9/4K4 w - - 0 1',
        solution: ['e4d2', 'd0e0', 'd2c0', 'e0d0', 'e2e9'],
        hints: [
            'Mã nhảy vào vị trí "câu vàng".',
            'Từ vị trí này, Mã chiếu Tướng.',
            'Ép Tướng đen lộ diện.',
            'Xe chiếu hết ở hàng đáy.'
        ],
        explanation: '"Kim Câu Mã" — Mã ở vị trí đặc biệt (góc cung) chiếu Tướng. Tướng không thể ở trong cung an toàn, bị ép ra ngoài. Xe chiếu hết. Thế Mã đẹp nhất cờ tướng.',
        playerSide: 'red',
        category: 'Thế cờ kinh điển'
    },
];

/**
 * Get puzzles filtered by difficulty
 */
export function getPuzzlesByDifficulty(difficulty: 'all' | 'easy' | 'medium' | 'hard'): Puzzle[] {
    if (difficulty === 'all') return PUZZLES;
    return PUZZLES.filter(p => p.difficulty === difficulty);
}

/**
 * Get puzzle by ID
 */
export function getPuzzleById(id: string): Puzzle | undefined {
    return PUZZLES.find(p => p.id === id);
}

/**
 * Get puzzle counts by difficulty
 */
export function getPuzzleCounts(): Record<string, number> {
    return {
        all: PUZZLES.length,
        easy: PUZZLES.filter(p => p.difficulty === 'easy').length,
        medium: PUZZLES.filter(p => p.difficulty === 'medium').length,
        hard: PUZZLES.filter(p => p.difficulty === 'hard').length,
    };
}
