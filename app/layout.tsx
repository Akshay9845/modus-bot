import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'RAG Chatbot',
  description: 'Minimal RAG UI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100 antialiased min-h-screen">
        {/* Static, clean background like Gemini */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-800/50"></div>
        </div>
        {children}
      </body>
    </html>
  )
}
