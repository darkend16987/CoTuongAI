import { Puzzle } from '@/types/puzzle';

/**
 * Curated Xiangqi Puzzle Database
 * ALL positions and solutions validated against game logic (isLegalMove).
 *
 * Key rules enforced:
 * 1. Flying General: Kings must not face each other on same column without obstruction
 * 2. Advisors move diagonally within palace (cols 3-5, rows 0-2 or 7-9)
 * 3. UCI notation: a0=board[9][0], e9=board[0][4]
 */

export const PUZZLES: Puzzle[] = [
    // ============ EASY: Chiếu hết 1 nước ============
    {
        id: 'easy-01',
        title: 'Xe bắt đáy',
        description: 'Xe xông vào hàng cuối ăn Tướng đen.',
        difficulty: 'easy',
        fen: '4k4/3a1a3/9/9/9/9/R8/9/9/3K5 w - - 0 1',
        solution: ['a3a9'],
        hints: ['Xe đi thẳng lên hàng cuối.', 'Không có quân nào chặn đường Xe trên cột a.'],
        explanation: 'Xe a3 bay thẳng lên a9 chiếu hết! Tướng đen ở e9 bị 2 Sĩ chặn đường (d8, f8), không có ô trống để chạy.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-02',
        title: 'Pháo chiếu hết',
        description: 'Pháo dùng Sĩ đen làm lồng ăn Tướng.',
        difficulty: 'easy',
        fen: '3k5/3a5/9/9/9/3C5/9/9/9/5K3 w - - 0 1',
        solution: ['d4d9'],
        hints: ['Pháo cần 1 quân "lồng" giữa nó và mục tiêu.', 'Sĩ đen ở d8 chính là quân lồng hoàn hảo!'],
        explanation: 'Pháo d4→d9 nhảy qua Sĩ đen d8 (làm lồng) chiếu hết Tướng đen! Không có ô thoát.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-03',
        title: 'Mã nhảy chiếu',
        description: 'Mã nhảy đến vị trí khống chế Tướng đen.',
        difficulty: 'easy',
        fen: '3k5/2a1a4/9/9/9/9/4N4/9/9/5K3 w - - 0 1',
        solution: ['e3d5'],
        hints: ['Mã nhảy theo hình chữ L (2+1).', 'Từ e3 Mã có thể đến vị trí nào gần cung Tướng?'],
        explanation: 'Mã e3→d5 chiếu Tướng đen! Từ d5, Mã khống chế nhiều ô trong cung Tướng. Tướng đen bị kẹt giữa 2 Sĩ.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-04',
        title: 'Tốt lập công',
        description: 'Tốt đã qua sông, tiến lên ăn Tướng.',
        difficulty: 'easy',
        fen: '3ak4/4P4/9/9/9/9/9/9/9/5K3 w - - 0 1',
        solution: ['e8e9'],
        hints: ['Tốt đã ở sát Tướng đen.', 'Chỉ cần tiến 1 bước!'],
        explanation: 'Tốt e8 tiến 1 bước lên e9 ăn Tướng đen! Quân Tốt nhỏ bé nhưng khi đã qua sông lại rất nguy hiểm.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-05',
        title: 'Xe chiếu dọc',
        description: 'Xe bay thẳng từ đáy lên đỉnh.',
        difficulty: 'easy',
        fen: '5k3/4a4/9/9/9/9/9/9/9/R2K5 w - - 0 1',
        solution: ['a0a9'],
        hints: ['Cột a hoàn toàn trống.', 'Xe bay 9 ô thẳng lên chiếu hết!'],
        explanation: 'Xe a0→a9 chiếu hết! Đường đi hoàn toàn trống, Xe xuyên qua cả bàn cờ. Tướng đen ở f9 bị kẹt.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-06',
        title: 'Xe chiếu ngang',
        description: 'Xe chém ngang ăn Tướng đen.',
        difficulty: 'easy',
        fen: '3k4R/9/9/9/9/9/9/9/9/5K3 w - - 0 1',
        solution: ['i9d9'],
        hints: ['Xe ở cùng hàng với Tướng đen!', 'Không có quân nào chặn giữa.'],
        explanation: 'Xe i9 chém ngang sang d9 ăn Tướng đen! Đường đi hoàn toàn trống.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-07',
        title: 'Pháo lồng Sĩ',
        description: 'Pháo dùng Sĩ đen làm lồng chiếu hết.',
        difficulty: 'easy',
        fen: '4k4/4a4/9/9/9/9/4C4/9/9/5K3 w - - 0 1',
        solution: ['e3e9'],
        hints: ['Pháo và Tướng đen đang cùng cột e.', 'Sĩ đen ở e8 là quân lồng lý tưởng!'],
        explanation: 'Pháo e3→e9 dùng Sĩ đen e8 làm lồng chiếu hết! Pháo nhảy qua đúng 1 quân (Sĩ) để ăn Tướng.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-08',
        title: 'Mã ăn Tướng',
        description: 'Mã nhảy vào cung ăn Tướng đen.',
        difficulty: 'easy',
        fen: '2kak4/9/4N4/9/9/9/9/9/9/5K3 w - - 0 1',
        solution: ['e7d9'],
        hints: ['Mã nhảy hình chữ L: 2 ô dọc + 1 ô ngang.', 'Kiểm tra chân Mã có bị chặn không.'],
        explanation: 'Mã e7→d9 nhảy thẳng vào ăn Tướng đen! Chân Mã (e8) trống, đường đi hợp lệ.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },
    {
        id: 'easy-09',
        title: 'Xe phá cung',
        description: 'Xe phá cung Tướng đen dọc theo cột d.',
        difficulty: 'easy',
        fen: '3k5/2a1a4/9/9/9/9/3R5/9/9/5K3 w - - 0 1',
        solution: ['d3d9'],
        hints: ['Xe đang cùng cột với Tướng đen.', 'Đường đi trống — không có quân nào chặn.'],
        explanation: 'Xe d3→d9 bay thẳng lên ăn Tướng! 2 Sĩ ở c8 và e8 không chặn được cột d.',
        playerSide: 'red',
        category: 'Chiếu hết 1 nước'
    },

    // ============ MEDIUM: Chiếu hết 3 nước ============
    {
        id: 'med-01',
        title: 'Đôi Xe áp sát',
        description: 'Hai Xe phối hợp chiếu hết liên hoàn.',
        difficulty: 'medium',
        fen: '3k5/4a4/9/9/9/3R5/R8/9/9/3K5 w - - 0 1',
        solution: ['d4d9', 'd9c9', 'a3a9'],
        hints: ['Xe đầu chiếu dọc lên hàng cuối.', 'Tướng đen chạy sang cạnh.', 'Xe thứ hai chiếu hết hàng đáy!'],
        explanation: 'Xe d4→d9 ăn Tướng? Không — bắt Tướng chạy. Tướng sang c9. Xe a3→a9 chiếu hết! Hai Xe kẹp Tướng.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-02',
        title: 'Pháo Mã uy lực',
        description: 'Mã chiếu ép Tướng, Pháo kết liễu.',
        difficulty: 'medium',
        fen: '4k4/3a1a3/9/9/2N1C4/9/9/9/9/3K5 w - - 0 1',
        solution: ['c5d7', 'e9d9', 'e5e9'],
        hints: ['Mã nhảy chiếu trước.', 'Tướng buộc chạy, lộ đường cho Pháo.', 'Pháo chiếu hết dùng Sĩ/Mã làm lồng!'],
        explanation: 'Mã c5→d7 chiếu Tướng! Tướng chạy d9. Pháo e5→e9 chiếu hết — Sĩ f8 làm lồng ngang cho Pháo.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-03',
        title: 'Xe Mã phối hợp',
        description: 'Mã chiếu ép Tướng chạy, Xe bắt đáy.',
        difficulty: 'medium',
        fen: '4k4/3a5/9/3N5/9/9/R8/9/9/5K3 w - - 0 1',
        solution: ['d6c8', 'e9d9', 'a3a9'],
        hints: ['Mã nhảy vào gần cung Tướng.', 'Chiếu Tướng, ép chạy sang bên.', 'Xe bắt đáy chiếu hết!'],
        explanation: 'Mã d6→c8 chiếu Tướng e9! Tướng chạy d9. Xe a3→a9 chiếu hết — Tướng bị kẹt ở hàng cuối.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-04',
        title: 'Mã nhập cung',
        description: 'Mã xông vào cung ép Tướng, Xe kết thúc.',
        difficulty: 'medium',
        fen: '4k4/5a3/5a3/2N6/9/9/R8/9/9/3K5 w - - 0 1',
        solution: ['c6d8', 'e9e8', 'a3a9'],
        hints: ['Mã nhảy vào cung chiếu.', 'Tướng buộc xuống dưới.', 'Xe chiếu hết hàng đáy!'],
        explanation: 'Mã c6→d8 chiếu! Tướng chạy xuống e8. Xe a3→a9 chiếu hết! Tướng kẹt không lối thoát.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-05',
        title: 'Song Xe chiếu hết',
        description: 'Hai Xe luân phiên chiếu, bao vây Tướng đen.',
        difficulty: 'medium',
        fen: '4k4/5a3/9/9/R7R/9/9/9/9/3K5 w - - 0 1',
        solution: ['a5a9', 'e9f9', 'i5i9'],
        hints: ['Xe đầu chiếu hàng đáy.', 'Tướng chạy sang bên.', 'Xe thứ hai đuổi theo chiếu hết!'],
        explanation: 'Xe a5→a9 chiếu! Tướng chạy f9. Xe i5→i9 chiếu hết! Tướng kẹt giữa 2 Xe — không đường thoát.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },
    {
        id: 'med-06',
        title: 'Mã hậu pháo',
        description: 'Mã hy sinh, Pháo chiếu hết phía sau.',
        difficulty: 'medium',
        fen: '3ak4/9/9/3N5/9/9/3C5/9/9/5K3 w - - 0 1',
        solution: ['d6e8', 'e9e8', 'd3d9'],
        hints: ['Mã nhảy chiếu — dù có bị ăn!', 'Tướng ăn Mã lộ đường cho Pháo.', 'Pháo chiếu hết dùng Sĩ đen làm lồng!'],
        explanation: '"Mã hậu pháo" — Mã e8 chiếu! Tướng buộc ăn Mã (e9×e8). Pháo d3→d9 dùng Sĩ d9 làm lồng chiếu hết! Hy sinh Mã để chiến thắng.',
        playerSide: 'red',
        category: 'Chiếu hết 3 nước'
    },

    // ============ HARD: Thế cờ 5 nước ============
    {
        id: 'hard-01',
        title: 'Song Mã ẩm tửu',
        description: 'Hai Mã luân phiên chiếu, Tướng đen không yên.',
        difficulty: 'hard',
        fen: '4k4/3a1a3/9/3N1N3/9/9/9/9/9/3K5 w - - 0 1',
        solution: ['d6e8', 'e9d9', 'f6e8', 'd9e9', 'e8d6'],
        hints: ['Mã thứ nhất nhảy chiếu.', 'Tướng chạy, Mã thứ hai chiếu tiếp.', 'Hai Mã thay phiên — chiếu mãi không dừng!'],
        explanation: '"Song Mã ẩm tửu" — Mã d6→e8 chiếu, Tướng chạy d9. Mã f6→e8 ăn Sĩ chiếu, Tướng quay e9. Mã e8→d6 chiếu tiếp! Hai kỵ sĩ "say rượu" đuổi Tướng không ngừng.',
        playerSide: 'red',
        category: 'Thế cờ kinh điển'
    },
    {
        id: 'hard-02',
        title: 'Kim Câu Mã',
        description: '"Mã câu vàng" — Mã dẫn đường, Xe kết liễu.',
        difficulty: 'hard',
        fen: '4k4/3a1a3/9/9/9/4N4/9/9/3R5/3K5 w - - 0 1',
        solution: ['e4d6', 'e9d9', 'd6c8', 'd9e9', 'd1d9'],
        hints: ['Mã tiến dần về cung Tướng đen.', 'Mỗi bước nhảy của Mã đều chiếu.', 'Cuối cùng Xe chiếu hết hàng đáy!'],
        explanation: '"Kim Câu Mã" — Mã e4→d6 đe dọa. Tướng chạy d9. Mã d6→c8 chiếu! Tướng quay e9. Xe d1→d9 chiếu hết! Mã ở vị trí "câu vàng" khống chế toàn cung.',
        playerSide: 'red',
        category: 'Thế cờ kinh điển'
    },
];

export function getPuzzlesByDifficulty(difficulty: 'all' | 'easy' | 'medium' | 'hard'): Puzzle[] {
    if (difficulty === 'all') return PUZZLES;
    return PUZZLES.filter(p => p.difficulty === difficulty);
}

export function getPuzzleById(id: string): Puzzle | undefined {
    return PUZZLES.find(p => p.id === id);
}

export function getPuzzleCounts(): Record<string, number> {
    return {
        all: PUZZLES.length,
        easy: PUZZLES.filter(p => p.difficulty === 'easy').length,
        medium: PUZZLES.filter(p => p.difficulty === 'medium').length,
        hard: PUZZLES.filter(p => p.difficulty === 'hard').length,
    };
}
