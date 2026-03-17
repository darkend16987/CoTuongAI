import React, { memo, useState, useRef, useCallback } from 'react';
import { isRed } from '@/lib/gameLogic';
import { Board, Position, Move, MateThreat } from '@/types/game';

interface Props {
    board: Board;
    selected: Position | null;
    lastMove: Move | null;
    validMoves: Position[];
    hints: Move | null;
    mateThreat: MateThreat | null;
    onSquareClick: (r: number, c: number) => void;
}

const XiangqiBoard: React.FC<Props> = memo(({
    board,
    selected,
    lastMove,
    hints,
    validMoves,
    mateThreat,
    onSquareClick
}) => {
    const cols = 9;
    const rows = 10;
    const cellSize = 52;
    const width = cols * cellSize;
    const height = rows * cellSize;
    const padding = 36;

    // Drag state
    const [dragging, setDragging] = useState<{ r: number; c: number } | null>(null);
    const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    // Get SVG coordinates from mouse/touch event
    const getSvgCoords = useCallback((clientX: number, clientY: number) => {
        if (!svgRef.current) return null;
        const rect = svgRef.current.getBoundingClientRect();
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    }, []);

    // Get board position from SVG coordinates
    const getBoardPos = useCallback((x: number, y: number) => {
        const c = Math.round((x - padding) / cellSize);
        const r = Math.round((y - padding) / cellSize);
        if (r >= 0 && r < 10 && c >= 0 && c < 9) {
            return { r, c };
        }
        return null;
    }, []);

    // Handle drag start
    const handleDragStart = useCallback((r: number, c: number, clientX: number, clientY: number) => {
        const piece = board[r][c];
        if (!piece || !isRed(piece)) return;

        setDragging({ r, c });
        onSquareClick(r, c);

        const coords = getSvgCoords(clientX, clientY);
        if (coords) {
            setDragPos(coords);
        }
    }, [board, onSquareClick, getSvgCoords]);

    // Handle drag move
    const handleDragMove = useCallback((clientX: number, clientY: number) => {
        if (!dragging) return;

        const coords = getSvgCoords(clientX, clientY);
        if (coords) {
            setDragPos(coords);
        }
    }, [dragging, getSvgCoords]);

    // Handle drag end
    const handleDragEnd = useCallback((clientX: number, clientY: number) => {
        if (!dragging) return;

        const coords = getSvgCoords(clientX, clientY);
        if (coords) {
            const targetPos = getBoardPos(coords.x, coords.y);
            if (targetPos && (targetPos.r !== dragging.r || targetPos.c !== dragging.c)) {
                const isValidTarget = validMoves.some(m => m.r === targetPos.r && m.c === targetPos.c);
                if (isValidTarget) {
                    onSquareClick(targetPos.r, targetPos.c);
                }
            }
        }

        setDragging(null);
        setDragPos(null);
    }, [dragging, getSvgCoords, getBoardPos, validMoves, onSquareClick]);

    // Mouse event handlers
    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        handleDragMove(e.clientX, e.clientY);
    }, [handleDragMove]);

    const handleMouseUp = useCallback((e: React.MouseEvent) => {
        handleDragEnd(e.clientX, e.clientY);
    }, [handleDragEnd]);

    const handleMouseLeave = useCallback(() => {
        if (dragging) {
            setDragging(null);
            setDragPos(null);
        }
    }, [dragging]);

    // Touch event handlers
    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        if (e.touches.length > 0) {
            handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, [handleDragMove]);

    const handleTouchEnd = useCallback((e: React.TouchEvent) => {
        if (e.changedTouches.length > 0) {
            handleDragEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
        }
    }, [handleDragEnd]);

    // Star markers for cannon and pawn positions
    const renderStarMarker = (cx: number, cy: number, size: number = 4) => {
        const offset = 6;
        const len = size;
        const segments = [];
        // Top-left
        if (cx > 0) {
            segments.push(<path key={`s-tl-${cx}-${cy}`} d={`M${cx * cellSize + padding - offset},${cy * cellSize + padding - offset - len} v${len} h${-len}`} />);
        }
        // Top-right
        if (cx < 8) {
            segments.push(<path key={`s-tr-${cx}-${cy}`} d={`M${cx * cellSize + padding + offset},${cy * cellSize + padding - offset - len} v${len} h${len}`} />);
        }
        // Bottom-left
        if (cx > 0) {
            segments.push(<path key={`s-bl-${cx}-${cy}`} d={`M${cx * cellSize + padding - offset},${cy * cellSize + padding + offset + len} v${-len} h${-len}`} />);
        }
        // Bottom-right
        if (cx < 8) {
            segments.push(<path key={`s-br-${cx}-${cy}`} d={`M${cx * cellSize + padding + offset},${cy * cellSize + padding + offset + len} v${-len} h${len}`} />);
        }
        return segments;
    };

    const renderGrid = () => {
        const lines = [];

        // Horizontal lines
        for (let i = 0; i < rows; i++) {
            lines.push(
                <line
                    key={`h-${i}`}
                    x1={padding}
                    y1={padding + i * cellSize}
                    x2={width - cellSize + padding}
                    y2={padding + i * cellSize}
                    stroke="#5c4033"
                    strokeWidth="1.2"
                />
            );
        }

        // Vertical lines
        for (let i = 0; i < cols; i++) {
            if (i === 0 || i === cols - 1) {
                lines.push(
                    <line
                        key={`v-${i}`}
                        x1={padding + i * cellSize}
                        y1={padding}
                        x2={padding + i * cellSize}
                        y2={height - cellSize + padding}
                        stroke="#5c4033"
                        strokeWidth="1.2"
                    />
                );
            } else {
                lines.push(
                    <line
                        key={`v-${i}-top`}
                        x1={padding + i * cellSize}
                        y1={padding}
                        x2={padding + i * cellSize}
                        y2={padding + 4 * cellSize}
                        stroke="#5c4033"
                        strokeWidth="1.2"
                    />
                );
                lines.push(
                    <line
                        key={`v-${i}-bot`}
                        x1={padding + i * cellSize}
                        y1={padding + 5 * cellSize}
                        x2={padding + i * cellSize}
                        y2={height - cellSize + padding}
                        stroke="#5c4033"
                        strokeWidth="1.2"
                    />
                );
            }
        }

        // Palace diagonals (Black)
        lines.push(
            <line key="bp-1" x1={padding + 3 * cellSize} y1={padding} x2={padding + 5 * cellSize} y2={padding + 2 * cellSize} stroke="#5c4033" strokeWidth="1.2" />
        );
        lines.push(
            <line key="bp-2" x1={padding + 5 * cellSize} y1={padding} x2={padding + 3 * cellSize} y2={padding + 2 * cellSize} stroke="#5c4033" strokeWidth="1.2" />
        );

        // Palace diagonals (Red)
        lines.push(
            <line key="rp-1" x1={padding + 3 * cellSize} y1={padding + 7 * cellSize} x2={padding + 5 * cellSize} y2={padding + 9 * cellSize} stroke="#5c4033" strokeWidth="1.2" />
        );
        lines.push(
            <line key="rp-2" x1={padding + 5 * cellSize} y1={padding + 7 * cellSize} x2={padding + 3 * cellSize} y2={padding + 9 * cellSize} stroke="#5c4033" strokeWidth="1.2" />
        );

        // Star markers (cannon positions: row 2 col 1,7 and row 7 col 1,7)
        const starPositions = [
            [1, 2], [7, 2], [1, 7], [7, 7], // Cannons
            [0, 3], [2, 3], [4, 3], [6, 3], [8, 3], // Black pawns
            [0, 6], [2, 6], [4, 6], [6, 6], [8, 6], // Red pawns
        ];
        lines.push(
            <g key="star-markers" fill="none" stroke="#5c4033" strokeWidth="1" opacity="0.5">
                {starPositions.map(([cx, cy]) => renderStarMarker(cx, cy))}
            </g>
        );

        return lines;
    };

    const renderPiece = (code: string, r: number, c: number) => {
        if (!code) return null;

        const isRedPiece = isRed(code);
        const label: Record<string, string> = {
            'k': '將', 'a': '士', 'b': '象', 'n': '馬', 'r': '車', 'c': '砲', 'p': '卒',
            'K': '帥', 'A': '仕', 'B': '相', 'N': '傌', 'R': '俥', 'C': '炮', 'P': '兵'
        };

        const isDragging = dragging?.r === r && dragging?.c === c;
        const isSelected = selected?.r === r && selected?.c === c;

        let posX = padding + c * cellSize;
        let posY = padding + r * cellSize;

        if (isDragging && dragPos) {
            posX = dragPos.x;
            posY = dragPos.y;
        }

        const pieceRadius = cellSize / 2 - 3;

        return (
            <g
                key={`p-${r}-${c}`}
                transform={`translate(${posX}, ${posY})`}
                className="cursor-grab active:cursor-grabbing"
                style={{
                    transition: isDragging ? 'none' : 'transform 0.15s ease-out',
                    zIndex: isDragging ? 1000 : 1
                }}
                onMouseDown={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    handleDragStart(r, c, e.clientX, e.clientY);
                }}
                onTouchStart={(e) => {
                    e.stopPropagation();
                    if (e.touches.length > 0) {
                        handleDragStart(r, c, e.touches[0].clientX, e.touches[0].clientY);
                    }
                }}
                onClick={(e) => {
                    e.stopPropagation();
                    if (!dragging) {
                        onSquareClick(r, c);
                    }
                }}
                role="button"
                aria-label={`Quân cờ ${label[code]} tại ${r}-${c}`}
            >
                {/* Shadow when dragging */}
                {isDragging && (
                    <circle
                        r={pieceRadius}
                        fill="rgba(0,0,0,0.35)"
                        cx={3}
                        cy={3}
                    />
                )}

                {/* Selection glow ring */}
                {isSelected && !isDragging && (
                    <circle
                        r={pieceRadius + 3}
                        fill="none"
                        stroke={isRedPiece ? '#ef4444' : '#8b5cf6'}
                        strokeWidth="2.5"
                        opacity="0.7"
                        className="animate-pulse-glow"
                    />
                )}

                {/* Piece outer ring (wood border) */}
                <circle
                    r={pieceRadius}
                    fill="url(#pieceGradient)"
                    stroke={isRedPiece ? '#b91c1c' : '#1e293b'}
                    strokeWidth="2"
                />

                {/* Inner decorative ring */}
                <circle
                    r={pieceRadius - 4}
                    fill="none"
                    stroke={isRedPiece ? '#b91c1c' : '#1e293b'}
                    strokeWidth="0.8"
                    opacity="0.6"
                />

                {/* Piece text */}
                <text
                    y="7"
                    textAnchor="middle"
                    fill={isRedPiece ? '#b91c1c' : '#1e293b'}
                    fontSize="22"
                    fontFamily="var(--font-noto-serif), 'Noto Serif SC', serif"
                    fontWeight="bold"
                    style={{ pointerEvents: 'none' }}
                >
                    {label[code]}
                </text>
            </g>
        );
    };

    return (
        <div className="relative select-none touch-none inline-block">
            <style>{`
                @keyframes pulse-ring {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.15); opacity: 0.6; }
                }
                .threat-ring {
                    animation: pulse-ring 1s ease-in-out infinite;
                    will-change: transform, opacity;
                }
                .valid-move-dot {
                    transition: transform 0.15s ease-out;
                }
                .valid-move-dot:hover {
                    transform: scale(1.3);
                }
                @keyframes hint-dash {
                    to { stroke-dashoffset: -20; }
                }
                .hint-line {
                    animation: hint-dash 0.8s linear infinite;
                }
            `}</style>

            <svg
                ref={svgRef}
                width={width + padding * 2}
                height={height + padding * 2}
                className="rounded-xl"
                style={{
                    boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
                }}
                role="img"
                aria-label="Bàn cờ Tướng"
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                {/* Board background with wood grain effect */}
                <defs>
                    <linearGradient id="boardBg" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#d4a44c" />
                        <stop offset="30%" stopColor="#c99a42" />
                        <stop offset="60%" stopColor="#d4a44c" />
                        <stop offset="100%" stopColor="#c49340" />
                    </linearGradient>
                    <linearGradient id="boardBorder" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#a0722a" />
                        <stop offset="100%" stopColor="#7a5020" />
                    </linearGradient>
                    <linearGradient id="pieceGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fde6b0" />
                        <stop offset="50%" stopColor="#f5d998" />
                        <stop offset="100%" stopColor="#e8c878" />
                    </linearGradient>
                </defs>

                {/* Outer border */}
                <rect
                    x="0" y="0"
                    width={width + padding * 2}
                    height={height + padding * 2}
                    fill="url(#boardBorder)"
                    rx="12"
                />
                {/* Inner board */}
                <rect
                    x="8" y="8"
                    width={width + padding * 2 - 16}
                    height={height + padding * 2 - 16}
                    fill="url(#boardBg)"
                    rx="8"
                />

                {renderGrid()}

                {/* River Text */}
                <text
                    x={width / 4 + padding}
                    y={padding + 4.65 * cellSize}
                    fontSize="18"
                    fill="#5c4033"
                    textAnchor="middle"
                    opacity="0.5"
                    fontFamily="var(--font-noto-serif), 'Noto Serif SC', serif"
                >
                    楚河
                </text>
                <text
                    x={width * 3 / 4 + padding}
                    y={padding + 4.65 * cellSize}
                    fontSize="18"
                    fill="#5c4033"
                    textAnchor="middle"
                    opacity="0.5"
                    fontFamily="var(--font-noto-serif), 'Noto Serif SC', serif"
                >
                    漢界
                </text>

                {/* Highlight: Last move */}
                {lastMove && (
                    <>
                        <rect
                            x={padding + lastMove.from.c * cellSize - cellSize / 2}
                            y={padding + lastMove.from.r * cellSize - cellSize / 2}
                            width={cellSize}
                            height={cellSize}
                            fill="rgba(212, 168, 83, 0.25)"
                            rx="4"
                        />
                        <rect
                            x={padding + lastMove.to.c * cellSize - cellSize / 2}
                            y={padding + lastMove.to.r * cellSize - cellSize / 2}
                            width={cellSize}
                            height={cellSize}
                            fill="rgba(212, 168, 83, 0.4)"
                            rx="4"
                        />
                    </>
                )}

                {/* Highlight: Valid moves */}
                {validMoves.map((m, i) => {
                    const hasEnemy = board[m.r][m.c] && !isRed(board[m.r][m.c]);
                    return (
                        <g key={`v-${i}`}>
                            {hasEnemy ? (
                                <circle
                                    cx={padding + m.c * cellSize}
                                    cy={padding + m.r * cellSize}
                                    r={cellSize / 2 - 2}
                                    fill="none"
                                    stroke="rgba(239, 68, 68, 0.75)"
                                    strokeWidth="2.5"
                                    strokeDasharray="6,3"
                                    className="valid-move-dot"
                                />
                            ) : (
                                <circle
                                    cx={padding + m.c * cellSize}
                                    cy={padding + m.r * cellSize}
                                    r={7}
                                    fill="rgba(34, 197, 94, 0.6)"
                                    className="valid-move-dot"
                                />
                            )}
                        </g>
                    );
                })}

                {/* Mate Threat Indicator */}
                {mateThreat && (
                    <circle
                        cx={padding + mateThreat.kingPos.c * cellSize}
                        cy={padding + mateThreat.kingPos.r * cellSize}
                        r={cellSize / 2 + 2}
                        fill="none"
                        stroke="#ef4444"
                        strokeWidth="3"
                        className="threat-ring"
                    />
                )}

                {/* AI Hints */}
                {hints && (
                    <g>
                        <line
                            x1={padding + hints.from.c * cellSize}
                            y1={padding + hints.from.r * cellSize}
                            x2={padding + hints.to.c * cellSize}
                            y2={padding + hints.to.r * cellSize}
                            stroke="#8b5cf6"
                            strokeWidth="3"
                            strokeDasharray="8,4"
                            opacity="0.85"
                            className="hint-line"
                        />
                        {/* Arrowhead */}
                        <circle
                            cx={padding + hints.to.c * cellSize}
                            cy={padding + hints.to.r * cellSize}
                            r={6}
                            fill="#8b5cf6"
                            opacity="0.85"
                        />
                        <circle
                            cx={padding + hints.from.c * cellSize}
                            cy={padding + hints.from.r * cellSize}
                            r={4}
                            fill="#8b5cf6"
                            opacity="0.5"
                        />
                    </g>
                )}

                {/* Click Targets (Invisible) */}
                {Array.from({ length: rows }).map((_, r) =>
                    Array.from({ length: cols }).map((_, c) => (
                        <rect
                            key={`c-${r}-${c}`}
                            x={padding + c * cellSize - cellSize / 2}
                            y={padding + r * cellSize - cellSize / 2}
                            width={cellSize}
                            height={cellSize}
                            fill="transparent"
                            onClick={() => onSquareClick(r, c)}
                        />
                    ))
                )}

                {/* Coordinates - Files (a-i) */}
                {Array.from({ length: cols }).map((_, i) => (
                    <text
                        key={`coord-col-${i}`}
                        x={padding + i * cellSize}
                        y={height + padding - 2}
                        fontSize="11"
                        fill="#5c4033"
                        textAnchor="middle"
                        fontWeight="600"
                        opacity="0.6"
                        style={{ userSelect: 'none' }}
                    >
                        {String.fromCharCode(97 + i)}
                    </text>
                ))}

                {/* Coordinates - Ranks (0-9) */}
                {Array.from({ length: rows }).map((_, i) => (
                    <text
                        key={`coord-row-${i}`}
                        x={padding - 14}
                        y={padding + i * cellSize + 4}
                        fontSize="11"
                        fill="#5c4033"
                        textAnchor="middle"
                        fontWeight="600"
                        opacity="0.6"
                        style={{ userSelect: 'none' }}
                    >
                        {9 - i}
                    </text>
                ))}

                {/* Render Pieces - non-dragging pieces first, then dragging piece on top */}
                {board.map((row, r) =>
                    row.map((code, c) => {
                        if (dragging?.r === r && dragging?.c === c) return null;
                        return renderPiece(code, r, c);
                    })
                )}
                {dragging && board[dragging.r][dragging.c] &&
                    renderPiece(board[dragging.r][dragging.c], dragging.r, dragging.c)
                }
            </svg>
        </div>
    );
}, (prev, next) => {
    return (
        prev.selected === next.selected &&
        prev.lastMove === next.lastMove &&
        prev.hints === next.hints &&
        prev.mateThreat === next.mateThreat &&
        JSON.stringify(prev.validMoves) === JSON.stringify(next.validMoves) &&
        JSON.stringify(prev.board) === JSON.stringify(next.board)
    );
});

XiangqiBoard.displayName = 'XiangqiBoard';

export default XiangqiBoard;