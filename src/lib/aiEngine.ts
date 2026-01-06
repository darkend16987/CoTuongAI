/**
 * AI Engine Manager - Wrapper for ffish.js (Fairy-Stockfish)
 * Handles initialization, position evaluation, and move generation
 */

export interface EngineMove {
    move: string;          // e.g., "e2e4"
    score: number;         // Centipawn evaluation (-1000 to +1000)
    depth: number;         // Search depth
    pv: string[];          // Principal variation (best line)
}

export interface EngineEvaluation {
    score: number;         // Centipawn score from current player's perspective
    mate?: number;         // Mate in N moves (if applicable)
    depth: number;
}

class AIEngine {
    private worker: Worker | null = null;
    private initialized: boolean = false;
    private messageId: number = 0;
    private pendingRequests: Map<number, {
        resolve: (value: any) => void;
        reject: (reason: any) => void;
    }> = new Map();

    /**
     * Initialize the engine with Web Worker
     */
    async initialize(): Promise<void> {
        if (this.initialized) return;

        return new Promise((resolve, reject) => {
            try {
                // Create worker from separate file
                this.worker = new Worker(new URL('./aiWorker.ts', import.meta.url));

                this.worker.onmessage = (e) => {
                    this.handleWorkerMessage(e.data);
                };

                this.worker.onerror = (error) => {
                    console.error('Worker error:', error);
                    reject(error);
                };

                // Send init command
                const id = this.sendCommand({ type: 'INIT' });

                this.pendingRequests.set(id, {
                    resolve: () => {
                        this.initialized = true;
                        resolve();
                    },
                    reject
                });

                // Timeout after 10 seconds
                setTimeout(() => {
                    if (!this.initialized) {
                        reject(new Error('Engine initialization timeout'));
                    }
                }, 10000);

            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Set board position using FEN
     */
    async setPosition(fen: string): Promise<void> {
        if (!this.initialized) {
            throw new Error('Engine not initialized');
        }

        return new Promise((resolve, reject) => {
            const id = this.sendCommand({
                type: 'POSITION',
                fen
            });

            this.pendingRequests.set(id, { resolve, reject });
        });
    }

    /**
     * Get best move for current position
     */
    async getBestMove(depth: number = 10): Promise<EngineMove> {
        if (!this.initialized) {
            throw new Error('Engine not initialized');
        }

        return new Promise((resolve, reject) => {
            const id = this.sendCommand({
                type: 'GO',
                depth
            });

            this.pendingRequests.set(id, { resolve, reject });

            // Timeout based on depth
            const timeout = Math.min(depth * 2000, 30000);
            setTimeout(() => {
                const request = this.pendingRequests.get(id);
                if (request) {
                    this.pendingRequests.delete(id);
                    reject(new Error('Engine calculation timeout'));
                }
            }, timeout);
        });
    }

    /**
     * Evaluate current position
     */
    async evaluate(fen: string, depth: number = 8): Promise<EngineEvaluation> {
        if (!this.initialized) {
            throw new Error('Engine not initialized');
        }

        return new Promise((resolve, reject) => {
            const id = this.sendCommand({
                type: 'EVALUATE',
                fen,
                depth
            });

            this.pendingRequests.set(id, { resolve, reject });
        });
    }

    /**
     * Get top N moves for current position
     */
    async getTopMoves(count: number = 3, depth: number = 8): Promise<EngineMove[]> {
        if (!this.initialized) {
            throw new Error('Engine not initialized');
        }

        return new Promise((resolve, reject) => {
            const id = this.sendCommand({
                type: 'TOP_MOVES',
                count,
                depth
            });

            this.pendingRequests.set(id, { resolve, reject });
        });
    }

    /**
     * Stop current calculation
     */
    stop(): void {
        if (this.worker) {
            this.worker.postMessage({ type: 'STOP' });
        }
    }

    /**
     * Terminate engine
     */
    terminate(): void {
        if (this.worker) {
            this.worker.terminate();
            this.worker = null;
            this.initialized = false;
            this.pendingRequests.clear();
        }
    }

    // Private methods

    private sendCommand(command: any): number {
        const id = ++this.messageId;

        if (this.worker) {
            this.worker.postMessage({ id, ...command });
        }

        return id;
    }

    private handleWorkerMessage(data: any): void {
        const { id, type, ...payload } = data;

        const request = this.pendingRequests.get(id);

        if (!request) {
            console.warn('Received response for unknown request:', id);
            return;
        }

        this.pendingRequests.delete(id);

        if (type === 'ERROR') {
            request.reject(new Error(payload.error));
        } else {
            request.resolve(payload);
        }
    }
}

// Singleton instance
let engineInstance: AIEngine | null = null;

export const getEngine = (): AIEngine => {
    if (!engineInstance) {
        engineInstance = new AIEngine();
    }
    return engineInstance;
};

export const initializeEngine = async (): Promise<void> => {
    const engine = getEngine();
    await engine.initialize();
};

export default AIEngine;