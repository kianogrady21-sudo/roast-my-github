import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Roast My GitHub | AI Profile Roaster',
  description: 'Get your GitHub profile roasted by AI. Brutal developer feedback.',
  themeColor: '#10b981',
  openGraph: { title: '👨‍💻 Roast My GitHub', description: 'Get your GitHub profile roasted by AI.', type: 'website' },
  twitter: { card: 'summary_large_image', title: '👨‍💻 Roast My GitHub', description: 'Get your GitHub profile roasted by AI.' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>👨‍💻</text></svg>" /></head>
      <body className="min-h-screen bg-[#0a0a0a] text-white antialiased">{children}</body>
    </html>
  )
}
