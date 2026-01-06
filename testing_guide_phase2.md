# Phase 2 - Testing & Verification Guide

## 🎯 Pre-Launch Checklist

### 1. Build & Start
```bash
# Stop existing containers
docker-compose down

# Rebuild with new dependencies
docker-compose up --build

# Expected output:
# ✅ "ready started server on 0.0.0.0:3000"
# ✅ No TypeScript errors
# ✅ No WASM loading errors
```

### 2. Browser Console Check
Open http://localhost:3005 and check console:

```javascript
// Expected logs:
✅ "Worker: Initializing Stockfish..."
✅ "Engine initialized"
✅ No errors related to ffish or WASM
```

---

## 🔬 Feature Testing

### Test 1: AI Initialization
**Steps:**
1. Load page
2. Wait for "AI đã sẵn sàng!" message
3. Check evaluation bar appears

**Expected Results:**
- ✅ Loading spinner disappears within 5 seconds
- ✅ Evaluation bar shows ~0 (balanced)
- ✅ "Chào mừng! Đang khởi động AI..." → "AI đã sẵn sàng!"

**Debug If Fails:**
```javascript
// In browser console:
const engine = await import('./lib/aiEngine').then(m => m.getEngine());
await engine.initialize();
// Should not throw errors
```

---

### Test 2: Human Move + AI Response
**Steps:**
1. Click red pawn (e.g., row 6, col 4)
2. See valid move indicators (green dots)
3. Click valid destination
4. Wait for AI to respond

**Expected Results:**
- ✅ Move executes immediately
- ✅ "AI đang tính toán..." overlay appears
- ✅ AI responds within 3 seconds
- ✅ Evaluation bar updates
- ✅ Log shows AI move with score

**Debug If Fails:**
```javascript
// Check if worker is responding:
// In aiWorker.ts, add console.log in onmessage
console.log('Worker received:', msg.type);
```

---

### Test 3: Evaluation Bar
**Steps:**
1. Play several moves
2. Observe evaluation bar changes

**Expected Behavior:**
- Bar moves **right** (red) when red is winning
- Bar moves **left** (black) when black is winning
- Number shows centipawn score

**Manual Test:**
```typescript
// Simulate winning position:
// Capture several black pieces
// Evaluation should be > +500
```

---

### Test 4: Hint System
**Steps:**
1. Click "Gợi ý" button
2. Wait for calculation

**Expected Results:**
- ✅ Button shows loading state
- ✅ Hint message appears in log panel
- ✅ Shows algebraic notation (e.g., "e2 đến e4")

**Debug If Fails:**
```javascript
// Check getHint function in useGame hook
// Ensure moveToCoords returns valid coordinates
```

---

### Test 5: Blunder Detection (Strict Mode)
**Steps:**
1. Select "Thầy Nghiêm Khắc" personality
2. Make a bad move (e.g., sacrifice rook for nothing)

**Expected Results:**
- ✅ Warning appears: "Cảnh báo! Nước đi này yếu..."
- ✅ Move still executes (warning only)

**Known Issue:**
- Blunder detection may be slow (2-3 seconds) due to double evaluation

---

### Test 6: Game Reset
**Steps:**
1. Play a few moves
2. Click "Ván mới"

**Expected Results:**
- ✅ Board resets to initial position
- ✅ Evaluation returns to ~0
- ✅ Logs cleared (except welcome message)
- ✅ Turn set to red

---

### Test 7: Performance Check
**Monitor during gameplay:**

```javascript
// In browser DevTools > Performance tab
// Record a session with 5-10 moves

// Expected:
// ✅ UI remains responsive during AI calculation
// ✅ No frame drops on board animations
// ✅ Memory usage stable (no leaks)
```

**Acceptable Metrics:**
- AI calculation: 1-5 seconds (depends on depth)
- UI response time: < 100ms
- Memory increase per game: < 10MB

---

### Test 8: Error Handling
**Intentional Break Tests:**

#### 8a. Kill Worker
```javascript
// In browser console:
const engine = await import('./lib/aiEngine').then(m => m.getEngine());
engine.terminate();
// Try to get hint → should show error message
```

#### 8b. Invalid FEN
```javascript
// Modify fenConverter to return invalid FEN
// Should show error in logs, not crash
```

#### 8c. Network Disconnect
```javascript
// Disable network in DevTools
// Reload page → should show offline message gracefully
```

---

## 🐛 Common Issues & Fixes

### Issue 1: "Worker: Initializing Stockfish..." stuck
**Cause:** ffish failed to load WASM

**Fix:**
```bash
# Check node_modules has ffish
ls node_modules/ffish

# Reinstall if missing
rm -rf node_modules package-lock.json
npm install
```

---

### Issue 2: AI never responds
**Cause:** Worker not receiving messages

**Debug:**
```typescript
// In aiWorker.ts, add at top:
console.log('Worker loaded');

// In onmessage:
self.onmessage = (e) => {
    console.log('Worker received:', e.data);
    // ...
};
```

**Check:** Console should show "Worker received: {type: 'GO', ...}"

---

### Issue 3: Evaluation bar stuck at 50%
**Cause:** Engine evaluation not returning

**Debug:**
```typescript
// In useGame.ts, executeMove function:
const eval = await engine.evaluate(fen, 5);
console.log('Eval result:', eval);
```

**Expected:** `{score: number, depth: number}`

---

### Issue 4: Blunder check too slow
**Temporary Fix:**
```typescript
// In useGame.ts, checkBlunder function:
// Reduce depth:
const eval = await engine.evaluate(fen, 3); // was 5
```

---

### Issue 5: Memory leak (RAM grows over time)
**Cause:** Board objects not garbage collected in worker

**Fix:**
```typescript
// In aiWorker.ts, add cleanup:
function setPosition(id, fen) {
    if (board) {
        board.delete(); // ← Important!
    }
    board = new ffish.Board('xiangqi', fen);
}
```

---

## ✅ Acceptance Criteria

Phase 2 is **READY FOR DEMO** if:

- [x] Engine initializes within 10 seconds
- [x] AI responds within 5 seconds per move
- [x] Evaluation bar updates correctly
- [x] Hint system works
- [x] No crashes during 10+ move game
- [x] Memory usage < 100MB after 5 games
- [x] UI never freezes (Web Worker working)

---

## 📊 Performance Benchmarks

Test on your machine and record:

```markdown
| Metric | Target | Your Result |
|--------|--------|-------------|
| Engine init time | < 5s | ___ s |
| AI move (depth 5) | < 2s | ___ s |
| AI move (depth 10) | < 5s | ___ s |
| Hint calculation | < 3s | ___ s |
| Memory per game | < 5MB | ___ MB |
| FPS during move | > 30 | ___ FPS |
```

---

## 🎉 Next Steps After Testing

If all tests pass:
1. Commit Phase 2 code
2. Tag release: `v0.2.0-alpha`
3. Deploy to staging environment
4. Gather user feedback
5. Plan Phase 2.5 (Mate threat detection)

If tests fail:
1. Document failing test cases
2. Fix critical issues first
3. Re-test
4. Consider rolling back to Phase 1 if blockers

---

## 📝 Bug Report Template

If you find bugs:

```markdown
**Bug:** [Short description]
**Steps to Reproduce:**
1. ...
2. ...

**Expected:** ...
**Actual:** ...
**Browser:** Chrome/Firefox/Safari vX.X
**Console Errors:** [Paste here]
**Screenshot:** [If applicable]
```

Send to: [Your bug tracking system]