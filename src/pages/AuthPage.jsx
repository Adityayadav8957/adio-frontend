import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { supabase } from '../supabaseClient'
import { Music, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function AuthPage() {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    return (
        <div
            className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden text-white"
            style={{
                background: 'linear-gradient(to bottom, #1f1f1f 0%, #121212 100%)',
                fontFamily: "'DM Sans', system-ui, sans-serif",
            }}
        >
            {/* Main Content */}
            <div className={`relative w-full max-w-md transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                {/* Logo & Title */}
                <div className="text-center mb-8 space-y-4">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#1ed760] mb-4 shadow-lg hover:scale-105 transition-transform">
                        <Music className="w-10 h-10 text-black fill-black" />
                    </div>
                    <h1 className="text-5xl font-bold mb-2 tracking-tighter">
                        Adio
                    </h1>
                    <p className="text-[#b3b3b3] text-lg flex items-center justify-center gap-2">
                        <Sparkles className="w-5 h-5" />
                        Your Premium Music Experience
                    </p>
                </div>

                {/* Auth Card */}
                <div className="bg-[#121212] rounded-lg p-8 shadow-2xl border border-[#282828]">
                    <Auth
                        supabaseClient={supabase}
                        appearance={{
                            theme: ThemeSupa,
                            variables: {
                                default: {
                                    colors: {
                                        brand: '#1ed760',
                                        brandAccent: '#1abc54',
                                        brandButtonText: 'black',
                                        defaultButtonBackground: 'transparent',
                                        defaultButtonBackgroundHover: '#333333',
                                        defaultButtonBorder: '#727272',
                                        defaultButtonText: 'white',
                                        dividerBackground: '#2a2a2a',
                                        inputBackground: '#121212',
                                        inputBorder: '#727272',
                                        inputBorderHover: 'white',
                                        inputBorderFocus: 'white',
                                        inputText: 'white',
                                        inputLabelText: 'white',
                                        inputPlaceholder: '#b3b3b3',
                                    },
                                    space: {
                                        inputPadding: '12px 16px',
                                        buttonPadding: '12px 24px',
                                    },
                                    borderWidths: {
                                        buttonBorderWidth: '1px',
                                        inputBorderWidth: '1px',
                                    },
                                    radii: {
                                        borderRadiusButton: '500px', // Pill shape for buttons
                                        buttonBorderRadius: '500px',
                                        inputBorderRadius: '4px',
                                    },
                                    fontSizes: {
                                        baseBodySize: '14px',
                                        baseInputSize: '16px',
                                        baseLabelSize: '14px',
                                        baseButtonSize: '14px',
                                    },
                                    fonts: {
                                        bodyFontFamily: "'DM Sans', sans-serif",
                                        buttonFontFamily: "'DM Sans', sans-serif",
                                        inputFontFamily: "'DM Sans', sans-serif",
                                        labelFontFamily: "'DM Sans', sans-serif",
                                    }
                                },
                            },
                            className: {
                                container: 'auth-container',
                                button: 'auth-button',
                                input: 'auth-input',
                            },
                        }}
                        providers={['google', 'github']}
                        redirectTo={window.location.origin}
                        theme="dark"
                    />
                </div>

                {/* Footer */}
                <div className="mt-6 text-center">
                    <p className="text-sm text-gray-500">
                        Stream millions of songs ad-free
                    </p>
                </div>
            </div>

            {/* Custom Styles for Auth UI */}
            <style>{`
        .auth-container {
          color: white;
        }
        .auth-button {
          font-weight: 600;
          transition: all 0.3s ease;
        }
        .auth-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(30, 215, 96, 0.3);
        }
        .auth-input:focus {
          box-shadow: 0 0 0 2px white;
        }
      `}</style>
        </div>
    )
}
