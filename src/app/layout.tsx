import type { Metadata } from 'next'
import { Inter, Noto_Serif_SC } from 'next/font/google'
import './globals.css'
import ErrorBoundary from '@/components/ErrorBoundary'

const inter = Inter({
    subsets: ['latin', 'vietnamese'],
    variable: '--font-inter',
    display: 'swap',
})

const notoSerifSC = Noto_Serif_SC({
    subsets: ['latin'],
    weight: ['400', '700', '900'],
    variable: '--font-noto-serif',
    display: 'swap',
})

export const metadata: Metadata = {
    title: 'Cờ Tướng AI — Học cờ cùng Trí tuệ Nhân tạo',
    description: 'Phần mềm dạy cờ tướng thông minh với AI phân tích nước đi, gợi ý chiến thuật, và thư viện Cờ Thế kinh điển.',
    keywords: ['cờ tướng', 'xiangqi', 'AI', 'cờ thế', 'học cờ', 'chinese chess'],
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="vi" className={`${inter.variable} ${notoSerifSC.variable}`}>
            <body className={`${inter.className} antialiased`}>
                <ErrorBoundary>
                    {children}
                </ErrorBoundary>
            </body>
        </html>
    )
}