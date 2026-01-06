# Xiangqi Master - Phase 2 File Structure

```
xiangqi-master/
├── .dockerignore
├── docker-compose.yml
├── Dockerfile
├── next.config.mjs
├── package.json                    ← UPDATED (added ffish)
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
│
├── public/
│   └── (static assets)
│
└── src/
    ├── app/
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx                ← REFACTORED (Phase 2)
    │
    ├── components/
    │   ├── ErrorBoundary.tsx
    │   ├── MentorPanel.tsx
    │   └── XiangqiBoard.tsx
    │
    ├── hooks/                       ← NEW FOLDER
    │   └── useGame.ts               ← NEW (main game logic hook)
    │
    ├── lib/
    │   ├── aiEngine.ts              ← NEW (engine manager)
    │   ├── aiWorker.ts              ← UPDATED (complete implementation)
    │   ├── fenConverter.ts          ← NEW (FEN ↔ Board converter)
    │   └── gameLogic.ts             ← (existing)
    │
    ├── store/
    │   └── useGameStore.ts          ← (optional, not used yet)
    │
    └── types/
        └── game.ts                  ← (existing)
```

## 📝 File Status Legend

- ✅ **EXISTING**: Already created in Phase 1
- 🆕 **NEW**: Need to create for Phase 2
- 🔄 **UPDATED**: Modify existing file

## Files to Create/Update

### 🆕 NEW FILES (6 files)
1. `src/hooks/useGame.ts` - Main game logic hook
2. `src/lib/aiEngine.ts` - AI engine manager wrapper
3. `src/lib/fenConverter.ts` - FEN notation converter
4. `package.json` - Add ffish dependency

### 🔄 UPDATED FILES (2 files)
1. `src/app/page.tsx` - Refactored to use useGame hook
2. `src/lib/aiWorker.ts` - Complete Web Worker implementation

### ✅ NO CHANGES (10 files)
- All config files (docker, next, tailwind, etc.)
- `src/components/*` - All components stay the same
- `src/lib/gameLogic.ts` - Already complete
- `src/types/game.ts` - No changes needed

---

## 🚀 Implementation Steps

### Step 1: Install Dependencies
```bash
npm install ffish
```

### Step 2: Create New Files
Copy content from artifacts:
- Artifact #1: `package.json`
- Artifact #2: `fenConverter.ts`
- Artifact #3: `aiEngine.ts`
- Artifact #4: `aiWorker.ts`
- Artifact #5: `useGame.ts`
- Artifact #6: `page.tsx`

### Step 3: Create Folder Structure
```bash
mkdir -p src/hooks
```

### Step 4: Test
```bash
docker-compose down
docker-compose up --build
```

---

## 📊 Code Metrics

| Category | Lines of Code | Complexity |
|----------|---------------|------------|
| AI Engine | ~200 | Medium |
| Web Worker | ~250 | High |
| Game Hook | ~300 | High |
| FEN Converter | ~150 | Low |
| **Total Added** | **~900** | **Medium-High** |

---

## 🎯 What Phase 2 Brings

### Features Implemented ✅
- Real AI engine (Fairy-Stockfish WASM)
- Position evaluation (-1000 to +1000)
- Best move calculation
- Blunder detection (300+ centipawn loss)
- Hint system
- Non-blocking AI (Web Worker)
- Visual evaluation bar

### Not Yet Implemented ⏳
- Mate threat detection (Phase 2.5)
- Opening book (Phase 3)
- Puzzle database (Phase 3)
- Post-game analysis (Phase 3)
- Replay mode (Phase 3)

---

## 💾 Estimated Size
- Total new code: ~900 lines
- ffish.js WASM: ~2MB (downloaded on first load)
- Build size increase: ~2.5MB