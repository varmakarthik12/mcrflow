import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Tv,
  Calendar,
  Sparkles,
  Settings,
  Globe,
  Radio,
  LogOut,
  UserCheck,
  Menu,
  X
} from 'lucide-react';

import { formatTimeInTimezone } from '../utils/timezone';

export function Header({
  activeScreen,
  onSelectScreen,
  currentUser,
  onOpenLogin,
  onLogout,
  currentLanguage,
  onChangeLanguage,
  broadcastTimezone = "Asia/Kolkata",
  t
}) {
  const [smpteTimecode, setSmpteTimecode] = useState("00:00:00:00");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Live SMPTE 25fps PAL clock synchronized to configured broadcast timezone
  useEffect(() => {
    let frame = 0;
    const interval = setInterval(() => {
      const now = new Date();
      frame = (frame + 1) % 25;
      const timeStr = formatTimeInTimezone(now, broadcastTimezone, true);
      const ff = String(frame).padStart(2, '0');
      setSmpteTimecode(`${timeStr}:${ff}`);
    }, 40);

    return () => clearInterval(interval);
  }, [broadcastTimezone]);

  const navItems = [
    { id: 1, label: t('nav.dashboard') || "Dashboard", icon: LayoutDashboard },
    { id: 2, label: t('nav.channels') || "Channels", icon: Tv },
    { id: 3, label: t('nav.scheduling') || "Scheduling & EPG", icon: Calendar },
    { id: 4, label: t('nav.ad_templates') || "Ad & Layout Management", icon: Sparkles },
    { id: 5, label: t('nav.settings') || "Settings", icon: Settings },
  ];

  const getRoleBadgeClass = (role) => {
    if (role === 'admin') return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
    if (role === 'operator') return 'bg-sky-500/20 text-sky-300 border-sky-500/30';
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
  };

  const getInitials = (user) => {
    if (!user) return "OP";
    const name = user.display_name || user.username || "Op";
    return name.slice(0, 2).toUpperCase();
  };

  const renderNavButtons = (onItemClick) => (
    <div className="space-y-1.5">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeScreen === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              onSelectScreen(item.id);
              if (onItemClick) onItemClick();
            }}
            title={item.label}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all duration-150 text-left cursor-pointer ${
              isActive
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-bold shadow-md shadow-indigo-600/30 border border-indigo-400/40'
                : 'text-gray-300 hover:text-white hover:bg-[#1E293B] border border-transparent font-medium'
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-sky-300' : 'text-gray-400'}`} />
            <span className="truncate flex-1">{item.label}</span>
            {isActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-sm shadow-sky-400/50"></span>
            )}
          </button>
        );
      })}
    </div>
  );

  const renderBottomDock = (isMobile = false) => (
    <div className="space-y-3 pt-3 border-t border-[#1E293B]">
      {/* Live SMPTE PAL Timecode Display */}
      <div className="bg-[#0B0F17] border border-[#1E293B] px-3 py-2 rounded-xl shadow-inner flex flex-col gap-0.5">
        <div className="flex items-center justify-between text-[10px] text-gray-400 font-bold font-mono tracking-wider">
          <span>{broadcastTimezone === "Asia/Kolkata" ? "IST PAL 25FPS" : `${broadcastTimezone.split('/').pop()} 25FPS`}</span>
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[9px] font-sans">LIVE</span>
          </span>
        </div>
        <div className="text-sm font-mono font-bold text-sky-400 tracking-widest text-center mt-0.5">
          {smpteTimecode}
        </div>
      </div>

      {/* Cluster Status Badge */}
      <div className="flex items-center justify-between bg-emerald-950/30 border border-emerald-500/20 px-3 py-1.5 rounded-lg text-[11px] text-emerald-300 font-medium">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>{t('common.healthy') || "100% Operational"}</span>
        </span>
        <span className="text-[10px] text-emerald-400/80 font-mono">OK</span>
      </div>

      {/* Multilingual Localization Selector */}
      <div className="relative flex items-center">
        <Globe className="w-3.5 h-3.5 text-sky-400 absolute left-2.5 pointer-events-none" />
        <select
          value={currentLanguage}
          onChange={(e) => onChangeLanguage(e.target.value)}
          className="w-full bg-[#1E293B] border border-[#334155] text-xs text-sky-300 font-medium rounded-lg pl-8 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-sky-500 cursor-pointer appearance-none truncate"
        >
          <option value="en">English (US)</option>
          <option value="hi">🇮🇳 हिन्दी (Hindi)</option>
          <option value="ta">🇮🇳 தமிழ் (Tamil)</option>
          <option value="te">🇮🇳 తెలుగు (Telugu)</option>
          <option value="bn">🇮🇳 বাংলা (Bengali)</option>
          <option value="mr">🇮🇳 मराठी (Marathi)</option>
          <option value="gu">🇮🇳 ગુજરાતી (Gujarati)</option>
          <option value="kn">🇮🇳 ಕನ್ನಡ (Kannada)</option>
          <option value="ml">🇮🇳 മലയാളം (Malayalam)</option>
          <option value="pa">🇮🇳 ਪੰਜਾਬੀ (Punjabi)</option>
          <option value="or">🇮🇳 ଓଡ଼ିଆ (Odia)</option>
        </select>
      </div>

      {/* Operator User Profile Badge & Sign Out Button */}
      {currentUser ? (
        <div className="bg-[#141B2D] border border-[#232F48] p-2.5 rounded-xl space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow">
              {getInitials(currentUser)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate">
                {currentUser.display_name || currentUser.username}
              </div>
              <span className={`inline-block text-[9px] px-1.5 py-0.2 rounded font-mono border uppercase font-semibold mt-0.5 ${getRoleBadgeClass(currentUser.role)}`}>
                {currentUser.role}
              </span>
            </div>
          </div>

          <button
            id={isMobile ? "mobile-logout-btn" : "header-logout-btn"}
            onClick={onLogout}
            title="Sign Out of Master Control"
            className="w-full flex items-center justify-center gap-2 px-3 py-1.5 bg-rose-500/15 hover:bg-rose-600 border border-rose-500/30 hover:border-rose-500 text-rose-300 hover:text-white rounded-lg text-xs font-semibold shadow-sm transition-all duration-150 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      ) : (
        <button
          onClick={onOpenLogin}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow cursor-pointer transition-colors"
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>Sign In</span>
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* ============================================================== */}
      {/* 1. Desktop & iPad Vertical Sidebar (md:flex)                  */}
      {/* ============================================================== */}
      <aside className="hidden md:flex md:w-60 lg:w-64 md:h-screen md:sticky md:top-0 bg-[#0F172A] border-r border-[#1E293B] flex-col justify-between p-4 z-40 select-none shadow-2xl shrink-0 overflow-y-auto">
        <div className="space-y-6">
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-sky-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
              <Radio className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black tracking-tight text-white flex items-center gap-1.5 leading-none">
                <span>MCRFLOW</span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </div>
              <div className="text-[10px] text-gray-400 font-medium tracking-wide mt-1">
                Master Control Playout
              </div>
            </div>
          </div>

          {/* Vertical Navigation Items */}
          <nav aria-label="Main Navigation">
            {renderNavButtons()}
          </nav>
        </div>

        {/* Bottom Dock */}
        {renderBottomDock(false)}
      </aside>

      {/* ============================================================== */}
      {/* 2. Mobile Top Navigation Bar (< md)                           */}
      {/* ============================================================== */}
      <header className="md:hidden sticky top-0 z-40 h-14 bg-[#0F172A]/95 backdrop-blur-md border-b border-[#1E293B] px-4 flex items-center justify-between shrink-0 select-none shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 via-sky-500 to-emerald-400 flex items-center justify-center shadow shrink-0">
            <Radio className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-xs font-black tracking-tight text-white flex items-center gap-1.5 leading-none">
              <span>MCRFLOW</span>
              <span className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
            </div>
            <div className="text-[9px] text-gray-400 font-medium">Master Control</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick SMPTE clock on mobile header */}
          <span className="text-[11px] font-mono font-bold text-sky-400 bg-[#0B0F17] px-2 py-0.5 rounded border border-[#1E293B]">
            {smpteTimecode.slice(0, 8)}
          </span>

          {/* Hamburger Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open Navigation Menu"
            className="p-1.5 rounded-lg bg-[#1E293B] text-gray-200 hover:text-white hover:bg-[#334155] border border-[#334155] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* ============================================================== */}
      {/* 3. Mobile Slide-out Drawer with Backdrop (< md)                */}
      {/* ============================================================== */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Menu */}
          <div className="relative w-72 max-w-[85vw] h-full bg-[#0F172A] border-r border-[#1E293B] shadow-2xl flex flex-col justify-between p-4 z-10 overflow-y-auto">
            <div className="space-y-5">
              {/* Drawer Header with Close Button */}
              <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 via-sky-500 to-emerald-400 flex items-center justify-center shadow shrink-0">
                    <Radio className="w-4 h-4 text-white" />
                  </div>
                  <div className="text-sm font-black text-white">MCRFLOW</div>
                </div>

                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Navigation Menu"
                  className="p-1.5 text-gray-400 hover:text-white hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Vertical Navigation in Drawer */}
              <nav aria-label="Mobile Navigation">
                {renderNavButtons(() => setMobileMenuOpen(false))}
              </nav>
            </div>

            {/* Bottom Dock in Drawer */}
            {renderBottomDock(true)}
          </div>
        </div>
      )}
    </>
  );
}
