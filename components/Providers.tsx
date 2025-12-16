'use client'

import { AuthProvider } from "@/contexts/AuthContext"
import { ThemeProvider, useTheme } from "@/contexts/ThemeContext"
import { Toaster } from "react-hot-toast"

function ThemedToaster() {
  const { theme } = useTheme()
  
  return (
    <Toaster 
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: theme === 'dark' ? '#1f2937' : '#ffffff',
          color: theme === 'dark' ? '#f9fafb' : '#111827',
          border: theme === 'dark' ? '1px solid #374151' : '1px solid #e5e7eb',
          boxShadow: theme === 'dark' 
            ? '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)' 
            : '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        },
        success: {
          duration: 3000,
          iconTheme: {
            primary: '#10b981',
            secondary: theme === 'dark' ? '#1f2937' : '#ffffff',
          },
        },
        error: {
          duration: 4000,
          iconTheme: {
            primary: '#ef4444',
            secondary: theme === 'dark' ? '#1f2937' : '#ffffff',
          },
        },
      }}
    />
  )
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ThemedToaster />
        <div className="relative min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-950 dark:via-slate-900 dark:to-indigo-950">
          {/* Animated background gradients - matching logo colors with distinct light/dark themes */}
          <div className="fixed inset-0 -z-10 overflow-hidden">
            {/* Light mode: Bright, colorful blobs */}
            {/* Dark mode: Deep, glowing orbs */}
            
            {/* Primary blob - Top right */}
            <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-gradient-to-br from-violet-300/70 to-purple-200/60 dark:from-violet-600/40 dark:to-purple-900/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-70 dark:opacity-40 animate-blob"></div>
            
            {/* Secondary blob - Bottom left */}
            <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-gradient-to-tr from-blue-300/70 to-cyan-200/60 dark:from-blue-600/40 dark:to-cyan-900/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-70 dark:opacity-40 animate-blob animation-delay-2000"></div>
            
            {/* Tertiary blob - Center */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-bl from-indigo-300/70 to-blue-200/60 dark:from-indigo-600/40 dark:to-blue-900/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-70 dark:opacity-40 animate-blob animation-delay-4000"></div>
            
            {/* Additional accent blobs for more depth */}
            <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-gradient-to-br from-pink-200/60 to-rose-100/50 dark:from-pink-600/30 dark:to-rose-900/15 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-2xl opacity-60 dark:opacity-30 animate-float"></div>
            
            <div className="absolute bottom-1/4 left-1/3 w-[350px] h-[350px] bg-gradient-to-tl from-teal-200/60 to-emerald-100/50 dark:from-teal-600/30 dark:to-emerald-900/15 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-2xl opacity-60 dark:opacity-30 animate-float animation-delay-2000"></div>
            
            {/* Rotating gradient mesh overlay for extra dynamism */}
            <div className="absolute inset-0 opacity-40 dark:opacity-20">
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-transparent via-indigo-100/40 to-transparent dark:from-transparent dark:via-indigo-500/10 dark:to-transparent animate-pulse-glow"></div>
            </div>
            
            {/* Floating animated symbols */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {/* Stars */}
              <div className="absolute top-[10%] left-[15%] text-indigo-400/30 dark:text-indigo-400/20 text-4xl animate-wave">✦</div>
              <div className="absolute top-[70%] right-[20%] text-violet-400/30 dark:text-violet-400/20 text-3xl animate-wave animation-delay-2000">✦</div>
              <div className="absolute bottom-[15%] left-[25%] text-blue-400/30 dark:text-blue-400/20 text-5xl animate-float-slow">✦</div>
              
              {/* Sparkles */}
              <div className="absolute top-[25%] right-[30%] text-purple-400/30 dark:text-purple-400/20 text-2xl animate-bounce-slow">✨</div>
              <div className="absolute bottom-[30%] right-[15%] text-pink-400/30 dark:text-pink-400/20 text-3xl animate-wave animation-delay-4000">✨</div>
              
              {/* Circles */}
              <div className="absolute top-[40%] left-[10%] text-cyan-400/25 dark:text-cyan-400/15 text-6xl animate-float-slow animation-delay-2000">●</div>
              <div className="absolute top-[60%] right-[35%] text-indigo-400/25 dark:text-indigo-400/15 text-4xl animate-wave animation-delay-6000">●</div>
              
              {/* Diamonds */}
              <div className="absolute top-[80%] left-[40%] text-violet-400/30 dark:text-violet-400/20 text-3xl animate-bounce-slow animation-delay-4000">◆</div>
              <div className="absolute top-[15%] right-[45%] text-blue-400/30 dark:text-blue-400/20 text-2xl animate-float-slow animation-delay-6000">◆</div>
              
              {/* Plus signs */}
              <div className="absolute bottom-[40%] left-[35%] text-teal-400/30 dark:text-teal-400/20 text-4xl animate-spin-slow">+</div>
              <div className="absolute top-[35%] right-[10%] text-purple-400/30 dark:text-purple-400/20 text-3xl animate-wave animation-delay-8000">+</div>
              
              {/* Dots */}
              <div className="absolute top-[50%] left-[5%] text-indigo-400/35 dark:text-indigo-400/25 text-2xl animate-float-slow animation-delay-10000">•</div>
              <div className="absolute bottom-[20%] right-[40%] text-blue-400/35 dark:text-blue-400/25 text-3xl animate-bounce-slow animation-delay-2000">•</div>
            </div>
            
            {/* Subtle grid pattern overlay */}
            <div className="absolute inset-0 opacity-[0.04] dark:opacity-[0.05]" style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(99, 102, 241) 1px, transparent 0)',
              backgroundSize: '40px 40px'
            }}></div>
          </div>
          
          {children}
        </div>
      </AuthProvider>
    </ThemeProvider>
  )
}
