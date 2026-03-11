'use client'

import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <>
      {/* Left side - Institutional depth */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-16 xl:px-24 relative">
        {/* Subtle vertical grid lines */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(148,163,184,0.04)_1px,transparent_1px)] bg-[size:80px_100%]" />
        
        {/* Analytical pattern overlay */}
        <div className="absolute inset-0 opacity-[0.02]">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="grid-signin" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-signin)" />
          </svg>
        </div>

        {/* Content with backdrop for readability */}
        <div className="space-y-8 relative z-10 bg-slate-800/60 backdrop-blur-md p-10 rounded-lg border border-slate-600/40">
          {/* Header */}
          <div className="space-y-4">
            <div className="text-[11px] font-mono text-slate-200 tracking-[0.2em] uppercase font-medium">
              Aegis Credit Intelligence
            </div>
            <h1 className="text-4xl xl:text-5xl font-serif text-white leading-[1.15] tracking-[-0.01em] font-bold">
              Institutional-Grade<br />Credit Decisioning
            </h1>
            
            {/* Institutional signals - not marketing */}
            <div className="pt-1 space-y-2 text-[14px] text-white font-medium leading-relaxed">
              <div>RBI-aligned Risk Framework</div>
              <div>Basel-style Expected Loss Modeling</div>
              <div>Multi-layer PD/LGD Engine</div>
            </div>
          </div>
          
          {/* Divider for hierarchy */}
          <div className="border-t border-slate-500/50" />
          
          {/* Philosophy */}
          <div className="space-y-5 text-white text-[16px] leading-[1.8] max-w-md font-medium">
            <p>
              Proprietary risk models engineered for Indian credit markets. 
              Real-time probability of default calculations with regulatory compliance built-in.
            </p>
            <p>
              Trusted by NBFCs, private credit funds, and institutional lenders 
              for high-stakes underwriting decisions.
            </p>
          </div>

          {/* System status - institutional realism */}
          <div className="pt-6 border-t border-slate-500/50">
            <div className="text-[11px] font-mono text-slate-200 tracking-[0.15em] uppercase mb-3 font-medium">
              System Status
            </div>
            <div className="space-y-2 text-[13px] text-white font-mono font-medium">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <span>Risk Engine v2.3</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <span>Data Freshness: &lt; 15 min</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <span>Model Integrity: Verified</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Integrated form */}
      <div className="flex-1 flex items-center justify-center px-8 py-12 relative">
        {/* Subtle animated gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/20 via-transparent to-slate-800/20 animate-pulse-slow" />
        
        <div className="w-full max-w-md relative z-10 animate-fade-in-up">
          <SignIn 
            appearance={{
              elements: {
                rootBox: "mx-auto",
                // Integrated dark surface - not white card
                card: "bg-slate-900/40 backdrop-blur-md border border-slate-800/60 shadow-none rounded-md",
                
                // Typography - maximum readability
                headerTitle: "text-white font-serif text-xl font-normal tracking-tight",
                headerSubtitle: "text-slate-200 text-sm font-light",
                headerBackLink: "text-slate-200 hover:text-white",
                
                // Social buttons - terminal style
                socialButtonsBlockButton: "bg-slate-800/50 border-slate-700/50 hover:bg-slate-800/70 text-white transition-all duration-150 rounded-sm font-normal text-sm",
                socialButtonsBlockButtonText: "text-white font-normal",
                socialButtonsIconButton: "text-white",
                
                // Primary button - subtle emphasis
                formButtonPrimary: "bg-slate-100 hover:bg-white text-slate-900 font-medium transition-all duration-150 rounded-sm shadow-none",
                
                // Links - high contrast
                footerActionLink: "text-slate-200 hover:text-white transition-colors duration-150",
                footerActionText: "text-slate-200",
                identityPreviewText: "text-white",
                identityPreviewEditButton: "text-slate-200 hover:text-white",
                
                // Form fields - maximum contrast
                formFieldInput: "bg-slate-800/50 border-slate-700/50 text-white placeholder:text-slate-400 rounded-sm focus:border-slate-600 focus:ring-1 focus:ring-slate-600 transition-all duration-150 font-normal",
                formFieldLabel: "text-white text-sm font-normal",
                formFieldInputShowPasswordButton: "text-slate-300 hover:text-white",
                
                // Divider
                dividerLine: "bg-slate-700/50",
                dividerText: "text-slate-300 text-xs font-mono uppercase tracking-wider",
                
                // Other elements - high visibility
                formFieldSuccessText: "text-emerald-400 text-xs",
                formFieldErrorText: "text-red-400 text-xs",
                formFieldHintText: "text-slate-200 text-xs",
                formFieldAction: "text-slate-200 hover:text-white",
                formFieldWarningText: "text-amber-400 text-xs",
                formFieldInfoText: "text-slate-200 text-xs",
                
                // Additional text elements
                formHeaderTitle: "text-white",
                formHeaderSubtitle: "text-slate-200",
                formResendCodeLink: "text-slate-200 hover:text-white",
                otpCodeFieldInput: "bg-slate-800/50 border-slate-700/50 text-white",
                
                // Alert and notification text
                alertText: "text-white",
                alert: "bg-slate-800/50 border-slate-700/50",
                
                // Remove default backgrounds
                main: "gap-6",
                formFieldRow: "gap-4",
              },
            }}
          />
          
          {/* Security signals - subtle trust indicators */}
          <div className="mt-6 pt-6 border-t border-slate-700/30 space-y-1.5 text-center">
            <div className="text-[10px] text-slate-400 font-mono tracking-wider">
              Multi-tenant secure architecture
            </div>
            <div className="text-[10px] text-slate-400 font-mono tracking-wider">
              End-to-end encrypted session
            </div>
            <div className="text-[10px] text-slate-400 font-mono tracking-wider">
              Audit-ready access logs
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
