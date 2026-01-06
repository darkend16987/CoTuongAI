'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props {
    children: React.ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export default class ErrorBoundary extends React.Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error("ErrorBoundary caught an error", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-stone-100">
                    <div className="bg-white p-8 rounded-lg shadow-xl max-w-md border-t-4 border-red-500">
                        <div className="flex justify-center mb-4">
                            <AlertTriangle className="text-red-500" size={48} />
                        </div>
                        <h2 className="text-xl font-bold text-center mb-2 text-stone-800">
                            Đã có lỗi xảy ra
                        </h2>
                        <p className="text-stone-600 text-center mb-6">
                            Ứng dụng gặp sự cố không mong muốn. Vui lòng tải lại trang.
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="w-full bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition-colors font-medium"
                        >
                            Tải lại trang
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}