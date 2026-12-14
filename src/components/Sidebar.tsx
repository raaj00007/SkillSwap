import { useEffect } from 'react';
import {
  LayoutDashboard,
  Home,
  CalendarCheck,
  Wallet,
  GraduationCap,
  Settings,
  ArrowLeftRight,
  X,
  Repeat,
} from 'lucide-react';
import { Member, NavTab } from '../types/skillswap';
import { MemberAvatar } from './MemberAvatar';

interface SidebarProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  activeMember: Member;
  balance: number;
  rollNumber: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSwitchMemberLanding: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Home', icon: Home },
  { id: 'wallet', label: 'Credit Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck },
  { id: 'mentor', label: 'Mentor Desk', icon: GraduationCap },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeTab,
  onChangeTab,
  activeMember,
  balance,
  rollNumber,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
  onSwitchMemberLanding,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen, onCloseMobile]);

  const handleNavClick = (tab: NavTab) => {
    onChangeTab(tab);
    onCloseMobile();
  };

  const sidebarContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="h-full flex flex-col justify-between bg-white dark:bg-slate-900 border-r border-[#E8EAF0] dark:border-slate-800">
        <div>
          {/* Logo Header */}
          <div className="h-16 px-5 flex items-center justify-between border-b border-[#E8EAF0] dark:border-slate-800">
            <button
              type="button"
              onClick={() => handleNavClick('overview')}
              className="flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#635BFF] rounded-lg"
            >
              <div className="w-9 h-9 rounded-xl bg-[#635BFF] text-white flex items-center justify-center shadow-sm shadow-[#635BFF]/25 shrink-0">
                <ArrowLeftRight className="w-4.5 h-4.5" />
              </div>
              {!isCompact && (
                <span className="text-lg font-bold tracking-tight text-[#171A2B] dark:text-white whitespace-nowrap">
                  SkillSwap
                </span>
              )}
            </button>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-[#747B8C] hover:text-[#171A2B] hover:bg-[#F7F8FC] dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden lg:inline-flex xl:hidden p-1.5 rounded-lg text-[#747B8C] hover:text-[#171A2B] hover:bg-[#F7F8FC] dark:hover:bg-slate-800 cursor-pointer text-xs font-mono"
              >
                {collapsed ? '»' : '«'}
              </button>
            )}
          </div>

          {/* Navigation Links */}
          <nav aria-label="Main navigation" className="p-3.5 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  title={isCompact ? item.label : undefined}
                  aria-label={isCompact ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#F0EEFF] text-[#635BFF] dark:bg-[#635BFF]/20 dark:text-[#A5A0FF]'
                      : 'text-[#5E6576] hover:text-[#171A2B] hover:bg-[#F7F8FC] dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60'
                  } ${isCompact ? 'justify-center px-2' : ''}`}
                >
                  <Icon
                    className={`w-4.5 h-4.5 shrink-0 ${
                      isActive ? 'text-[#635BFF] dark:text-[#A5A0FF]' : ''
                    }`}
                  />
                  {!isCompact && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Current Member & Switch Member */}
        {!isCompact && (
          <div className="p-4 border-t border-[#E8EAF0] dark:border-slate-800 space-y-3">
            <div className="rounded-2xl bg-[#F7F8FC] dark:bg-slate-800/60 border border-[#E8EAF0] dark:border-slate-700/70 p-3.5 space-y-3">
              <div className="flex items-center gap-2.5">
                <MemberAvatar memberId={activeMember.id} name={activeMember.name} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#171A2B] dark:text-white truncate">
                    {activeMember.name}
                  </p>
                  <p className="text-xs font-mono font-semibold text-[#635BFF] dark:text-[#A5A0FF] tabular-nums">
                    {balance} {balance === 1 ? 'credit' : 'credits'} available
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onCloseMobile();
                  onSwitchMemberLanding();
                }}
                className="w-full py-2 px-3 text-xs font-semibold rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#171A2B] dark:text-slate-200 hover:border-[#635BFF] hover:text-[#635BFF] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Repeat className="w-3.5 h-3.5" />
                Switch Member
              </button>
            </div>

            <p className="px-1 text-[11px] text-[#747B8C] dark:text-slate-500 flex items-center justify-between">
              <span>Roll No</span>
              <span className="font-mono font-semibold text-[#171A2B] dark:text-slate-300">
                {rollNumber}
              </span>
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden md:block shrink-0 transition-all duration-200 ${
          collapsed ? 'md:w-20 xl:w-64' : 'md:w-64'
        }`}
      >
        <div
          className={`fixed top-0 left-0 bottom-0 z-30 transition-all duration-200 ${
            collapsed ? 'md:w-20 xl:w-64' : 'md:w-64'
          }`}
        >
          {sidebarContent(false)}
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
