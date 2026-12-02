import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Globe,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  MessageSquare,
  Package
} from 'lucide-react';
import { siteConfig } from '../config/site';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('EN');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setLangMenuOpen(false);
  }, [location]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Our Services', href: '/services' },
    { name: 'How It Works', href: '/how-it-works' },
    { name: 'Shipping Calculator', href: '/shipping-calculator' },
    { name: 'Track Order', href: '/tracking' },
    { name: 'Contact', href: '/contact' },
  ];

  const languages = [
    { code: 'EN', label: 'EN (English)' },
    { code: '中文', label: '中文 (Mandarin)' },
    { code: 'हिन्दी', label: 'हिन्दी (Hindi)' },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-50 bg-white/95 backdrop-blur-md transition-all duration-200 border-b ${
          isScrolled ? 'border-[#EAEAEA] shadow-[0_1px_3px_rgba(0,0,0,0.02)]' : 'border-[#EAEAEA]'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-3">
            
            {/* Hira Outsourcing Official Logo */}
            <Link 
              to="/" 
              className="flex items-center focus:outline-none rounded-md py-1"
              aria-label="Hira Outsourcing Home"
            >
              <img 
                src="/images/hira_logo_white_to_black_precise.png" 
                alt="Hira Outsourcing" 
                className="h-7 sm:h-8 w-auto object-contain shrink-0" 
              />
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center space-x-6 lg:space-x-8" aria-label="Main Navigation">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    className={`text-xs sm:text-sm transition-colors relative py-1 ${
                      isActive 
                        ? 'text-[#111111] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#111111] after:rounded-full' 
                        : 'font-medium text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Right Controls: Desktop Get a Quote + Language Selector + Minimal Hamburger Menu */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Desktop Black Get a Quote Button */}
              <Link
                to="/quote"
                className="hidden md:inline-flex items-center gap-1.5 bg-[#111111] hover:bg-[#252525] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-colors shadow-xs"
              >
                <span>Get a Quote</span>
                <ArrowRight className="w-3 h-3 text-white/80" />
              </Link>
              {/* Language Selector */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLangMenuOpen(!langMenuOpen)}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] sm:text-[11px] font-medium text-[#111111] hover:bg-[#F5F5F5] rounded transition-colors"
                  aria-label="Select Language"
                >
                  <Globe className="w-3 h-3 text-[#111111] stroke-[1.4]" />
                  <span className="text-[10px] sm:text-[11px] font-medium tracking-tight">{currentLang}</span>
                  <ChevronDown className="w-2.5 h-2.5 text-[#555555] stroke-[1.5]" />
                </button>

                {langMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-32 bg-white border border-[#EAEAEA] rounded-lg shadow-lg py-1 z-50">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setCurrentLang(lang.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 text-[10.5px] flex items-center justify-between hover:bg-[#F5F5F5] transition-colors ${
                          currentLang === lang.code ? 'font-semibold text-[#111111] bg-[#FAFAFA]' : 'text-[#666666]'
                        }`}
                      >
                        <span>{lang.label}</span>
                        {currentLang === lang.code && <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Minimal Hamburger Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 text-[#111111] hover:bg-[#F5F5F5] rounded transition-colors focus:outline-none"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5 stroke-[2]" />
                )}
              </button>
            </div>

          </div>
        </div>

        {/* Minimal Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-[#EAEAEA] px-5 py-5 space-y-4 animate-in slide-in-from-top-2 duration-150">
            <div className="space-y-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between py-2 text-sm transition-colors ${
                      isActive
                        ? 'font-bold text-[#111111]'
                        : 'font-medium text-[#555555] hover:text-[#111111]'
                    }`}
                  >
                    <span>{link.name}</span>
                    {link.href === '/tracking' && (
                      <span className="text-[10px] font-semibold bg-[#111111]/5 text-[#111111] px-2 py-0.5 rounded-full border border-[#EAEAEA]">
                        Live
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#EAEAEA] space-y-2">
              <Link
                to="/quote"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#111111] text-white py-3 rounded-lg text-xs font-semibold"
              >
                <span>Get a Quote</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/tracking"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#F5F5F5] text-[#111111] py-2.5 rounded-lg text-xs font-semibold border border-[#EAEAEA] transition-colors"
                >
                  <Package className="w-3.5 h-3.5 text-[#111111]" />
                  <span>Track Order</span>
                </Link>
                <a
                  href={`https://wa.me/${siteConfig.whatsapp.number}?text=${encodeURIComponent(siteConfig.whatsapp.defaultMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111] py-2.5 rounded-lg text-xs font-medium border border-[#EAEAEA] transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#111111]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
