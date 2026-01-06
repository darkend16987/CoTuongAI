# Xiangqi Master - Phase 2: AI Integration

## 🎯 Overview

Phase 2 integrates **Fairy-Stockfish WASM** engine to provide:
- Real-time position evaluation
- AI opponent with adjustable difficulty
- Blunder detection
- Move hints
- Non-blocking calculations via Web Worker

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (if running without Docker)
- Modern browser (Chrome/Firefox/Safari)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Start with Docker (recommended)
docker-compose up --build

# 3. Open browser
http://localhost:3005
```

### Without Docker
```bash
npm install
npm run dev
# Open http://localhost:3000
```

---

## 📁 Architecture

```
┌─────────────┐
│   UI Layer  │ (React Components)
└──────┬──────┘
       │
┌──────▼──────┐
│ useGame Hook│ (Game State & Logic)
└──────┬──────┘
       │
┌──────▼──────┐
│ AI Engine   │ (Manager)
└──────┬──────┘
       │
┌──────▼──────┐
│ Web Worker  │ (ffish.js WASM)
└─────────────┘
```

### Key Components

#### 1. **useGame Hook** (`src/hooks/useGame.ts`)
- Central game state management
- Handles user interactions
- Coordinates with AI engine
- Manages turn flow

**Key Methods:**
```typescript
handleSquareClick(r, c)  // Handle piece selection & moves
getHint()                 // Request AI hint
resetGame()               // Start new game
checkBlunder(move)        // Evaluate if move is bad
```

#### 2. **AI Engine Manager** (`src/lib/aiEngine.ts`)
- Singleton wrapper for Web Worker
- Promise-based API
- Request/response correlation

**Key Methods:**
```typescript
await engine.initialize()          // Load WASM
await engine.setPosition(fen)      // Update board
await engine.getBestMove(depth)    // Get AI move
await engine.evaluate(fen, depth)  // Get position score
```

#### 3. **Web Worker** (`src/lib/aiWorker.ts`)
- Runs ffish.js in background thread
- Prevents UI blocking
- Handles message passing

**Message Types:**
```typescript
INIT       // Initialize engine
POSITION   // Set board position
GO         // Calculate best move
EVALUATE   // Get position evaluation
TOP_MOVES  // Get multiple good moves
STOP       // Halt calculation
```

#### 4. **FEN Converter** (`src/lib/fenConverter.ts`)
- Converts between Board array ↔ FEN string
- Algebraic notation helpers

**Key Functions:**
```typescript
boardToFEN(board, turn)           // [Board] → "rnba..."
fenToBoard(fen)                   // "rnba..." → [Board]
coordsToMove(from, to)            // {r,c} → "e2e4"
moveToCoords(move)                // "e2e4" → {r,c}
```

---

## 🎮 Features

### 1. AI Personalities

Three difficulty levels affect search depth:

| Personality | Depth | Play Style |
|-------------|-------|------------|
| Thầy Từ Tốn | 5 | Patient, allows mistakes |
| Thầy Nghiêm Khắc | 10 | Strict, warns blunders |
| Đại Sư | 15 | Master level, deep analysis |

**Usage:**
```typescript
// In page.tsx
const [personality, setPersonality] = useState(AI_PERSONALITIES.PATIENT);
```

### 2. Position Evaluation

Real-time centipawn evaluation displayed as:
- **Numeric score**: -1000 to +1000
- **Visual bar**: Red (player winning) ↔ Black (AI winning)
- **Text label**: "Đỏ ưu thế" / "Cân bằng" / "Đen ưu thế"

**Interpretation:**
- `+300` = Red has ~3 pawns advantage
- `0` = Balanced position
- `-500` = Black winning

### 3. Blunder Detection

When "Thầy Nghiêm Khắc" mode active:
- Checks if move loses > 300 centipawns
- Shows warning but allows move
- Logs explanation

**Implementation:**
```typescript
// In useGame.ts
const isBlunder = await checkBlunder(move, currentEval);
if (isBlunder) {
    addLog({ type: 'warning', text: 'Nước đi yếu!' });
}
```

### 4. Hint System

Click "Gợi ý" button to:
1. Calculate best move (using current depth)
2. Display algebraic notation in logs
3. Optionally show arrow on board (TODO)

**Example Log:**
> "Gợi ý: Di chuyển quân từ e2 đến e4"

---

## 🔧 Configuration

### Adjust AI Strength

Edit `src/app/page.tsx`:
```typescript
const AI_PERSONALITIES = {
    CUSTOM: {
        id: 'custom',
        name: 'Custom',
        desc: 'Your settings',
        depth: 12,  // Change this (5-20)
        icon: <Star />
    }
};
```

### Timeout Settings

Edit `src/lib/aiEngine.ts`:
```typescript
// In getBestMove():
const timeout = Math.min(depth * 2000, 30000);
//                               ↑ Change multiplier
//                                      ↑ Max timeout
```

### Blunder Threshold

Edit `src/hooks/useGame.ts`:
```typescript
// In checkBlunder():
if (evalDiff > 300) {  // Change threshold here
    // ...
}
```

---

## 🐛 Troubleshooting

### Engine Won't Initialize

**Symptoms:**
- "Đang khởi động AI..." never completes
- Console error: "Failed to load WASM"

**Solutions:**
```bash
# 1. Clear cache
rm -rf .next node_modules
npm install

# 2. Check ffish installation
ls node_modules/ffish

# 3. Verify next.config.mjs has:
webpack: (config) => {
    config.experiments = {
        asyncWebAssembly: true,
    };
    return config;
}
```

### AI Not Responding

**Symptoms:**
- "AI đang tính toán..." stuck forever
- No move after 30+ seconds

**Debug:**
```javascript
// In browser console:
const engine = await import('./lib/aiEngine').then(m => m.getEngine());
await engine.getBestMove(5);
// Check console for worker messages
```

**Fix:**
```typescript
// In aiWorker.ts, ensure:
postMessage({ id, type: 'SUCCESS', move: bestMove });
//            ↑ ID must match request
```

### Memory Leak

**Symptoms:**
- RAM usage grows after each game
- Browser slows down over time

**Fix:**
```typescript
// In aiWorker.ts, add to setPosition():
if (board) {
    board.delete();  // ← Essential!
}
board = new ffish.Board('xiangqi', fen);
```

### Evaluation Always Zero

**Cause:** evaluatePosition() not working

**Debug:**
```typescript
// In aiWorker.ts, add logging:
function evaluatePosition() {
    const score = /* ... */;
    console.log('Eval:', score);
    return score;
}
```

---

## 📊 Performance

### Benchmarks (Development Machine)

| Operation | Target | Typical |
|-----------|--------|---------|
| Engine Init | < 5s | 2-3s |
| Move (depth 5) | < 2s | 0.5-1s |
| Move (depth 10) | < 5s | 2-4s |
| Move (depth 15) | < 10s | 5-8s |
| Evaluation | < 1s | 0.3-0.5s |
| Hint | < 3s | 1-2s |

### Optimization Tips

1. **Reduce Depth for Faster Response:**
```typescript
const QUICK_DEPTH = 5;  // For hint
const NORMAL_DEPTH = 8; // For AI moves
```

2. **Cache Positions:**
```typescript
const evalCache = new Map<string, number>();
// Check cache before calling engine
```

3. **Use Progressive Deepening:**
```typescript
// Start at depth 3, gradually increase
for (let d = 3; d <= maxDepth; d++) {
    const move = await engine.getBestMove(d);
    // Update UI with current best
}
```

---

## 🔮 Future Enhancements (Phase 3)

### Planned Features
- [ ] Opening book integration
- [ ] Endgame tablebase
- [ ] Puzzle database
- [ ] Post-game analysis with graphs
- [ ] Save/load games (PGN format)
- [ ] Multiplayer mode
- [ ] Replay famous games

### Known Limitations
- No transposition table (ffish.js limitation)
- Simple evaluation (material-based only)
- No opening theory
- Single-threaded worker

---

## 📝 API Reference

### useGame Hook

```typescript
interface UseGameReturn {
    // State
    board: Board;
    turn: 'red' | 'black';
    selected: Position | null;
    validMoves: Position[];
    lastMove: Move | null;
    logs: Log[];
    mateThreat: MateThreat | null;
    analyzing: boolean;
    engineReady: boolean;
    evaluation: number | null;
    
    // Actions
    handleSquareClick: (r: number, c: number) => void;
    resetGame: () => void;
    getHint: () => Promise<void>;
    setPersonality: (p: Personality) => void;
}
```

### AI Engine

```typescript
class AIEngine {
    async initialize(): Promise<void>;
    async setPosition(fen: string): Promise<void>;
    async getBestMove(depth: number): Promise<EngineMove>;
    async evaluate(fen: string, depth: number): Promise<EngineEvaluation>;
    async getTopMoves(count: number, depth: number): Promise<EngineMove[]>;
    stop(): void;
    terminate(): void;
}

interface EngineMove {
    move: string;    // e.g., "e2e4"
    score: number;   // Centipawns
    depth: number;
    pv: string[];    // Principal variation
}

interface EngineEvaluation {
    score: number;
    mate?: number;
    depth: number;
}
```

---

## 👥 Contributing

### Code Style
- Use TypeScript strict mode
- Follow existing file structure
- Add JSDoc comments for public APIs
- Test with all 3 personalities

### Pull Request Process
1. Create feature branch
2. Add tests if applicable
3. Update documentation
4. Submit PR with description

---

## 📜 License

[Your License Here]

---

## 🙏 Acknowledgments

- **Fairy-Stockfish**: Chess variant engine
- **ffish.js**: JavaScript bindings
- **Next.js**: React framework
- **Tailwind CSS**: Styling

---

## 📞 Support

- Issues: [GitHub Issues]
- Discussions: [GitHub Discussions]
- Email: [your-email@example.com]

---

**Built with ❤️ for Xiangqi enthusiasts**