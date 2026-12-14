import { useCallback, useEffect, useRef, useState } from 'react';
import { createSeedState } from './data/seedData';
import {
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  CreateOfferInput,
  getMemberBalance,
  getMemberLedger,
  rateBooking,
} from './engine/skillSwapEngine';
import { Booking, NavTab, SkillOffer, SkillSwapState } from './types/skillswap';
import { loadState, loadTheme, saveState, saveTheme } from './utils/storage';
import { LandingPage } from './components/LandingPage';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { OverviewView } from './components/OverviewView';
import { MarketplaceView } from './components/MarketplaceView';
import { WalletView } from './components/WalletView';
import { MySessionsView } from './components/MySessionsView';
import { MentorDeskView } from './components/MentorDeskView';
import { SettingsView } from './components/SettingsView';
import { BookingModal } from './components/BookingModal';
import { CancelSessionModal } from './components/CancelSessionModal';
import { RatingModal } from './components/RatingModal';
import { CreateOfferModal } from './components/CreateOfferModal';
import { ToastContainer, ToastItem } from './components/ToastContainer';

export default function App() {
  const [state, setState] = useState<SkillSwapState>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Modals
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [cancelTargetBooking, setCancelTargetBooking] = useState<Booking | null>(null);
  const [rateTargetBooking, setRateTargetBooking] = useState<Booking | null>(null);
  const [createOfferOpen, setCreateOfferOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeq = useRef(1);

  const pushToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = toastSeq.current++;
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0];

  const selectedOffer: SkillOffer | null =
    selectedOfferId !== null
      ? state.offers.find((o) => o.id === selectedOfferId) ?? null
      : null;

  const recentEntries = getMemberLedger(state, activeMember.id);

  const handleEnterWithMember = (memberId: string) => {
    const target = state.members.find((m) => m.id === memberId);
    setState((prev) => ({
      ...prev,
      activeMemberId: memberId,
      enteredApp: true,
    }));
    setActiveTab('overview');
    if (target) {
      pushToast(
        'success',
        `Signed in as ${target.name} (${getMemberBalance(state, target.id)} credits available).`
      );
    }
  };

  const handleSelectMember = (memberId: string) => {
    const target = state.members.find((m) => m.id === memberId);
    setState((prev) => ({ ...prev, activeMemberId: memberId }));
    setSelectedOfferId(null);
    setCancelTargetBooking(null);
    setRateTargetBooking(null);
    if (target) {
      pushToast(
        'success',
        `Switched to ${target.name} (Balance: ${getMemberBalance(state, target.id)} credits).`
      );
    }
  };

  const handleAttemptOwnOffer = (offer: SkillOffer) => {
    pushToast(
      'error',
      `You cannot book your own skill offer ("${offer.title}").`
    );
  };

  const handleAttemptBook = (offerId: string, slotId: string) => {
    const result = bookSlot(state, activeMember.id, offerId, slotId);
    if (result.ok) {
      setState(result.state);
      pushToast('success', result.message);
    } else {
      pushToast('error', result.message);
    }
    return {
      ok: result.ok,
      message: result.message,
      booking: result.data,
    };
  };

  const handleConfirmCancel = (bookingId: string) => {
    const result = cancelBooking(state, activeMember.id, bookingId);
    if (result.ok) {
      setState(result.state);
      pushToast('success', result.message);
    } else {
      pushToast('error', result.message);
    }
  };

  const handleDirectCancelAttempt = (bookingId: string) => {
    const result = cancelBooking(state, activeMember.id, bookingId);
    if (result.ok) {
      setState(result.state);
      pushToast('success', result.message);
    } else {
      pushToast('error', result.message);
    }
  };

  const handleCompleteBooking = (bookingId: string) => {
    const result = completeBooking(state, activeMember.id, bookingId);
    if (result.ok) {
      setState(result.state);
      pushToast('success', result.message);
    } else {
      pushToast('error', result.message);
    }
  };

  const handleRateBooking = (bookingId: string, rating: number) => {
    const result = rateBooking(state, activeMember.id, bookingId, rating);
    if (result.ok) {
      setState(result.state);
      pushToast('success', result.message);
    } else {
      pushToast('error', result.message);
    }
  };

  const handleAlreadyRatedClick = (bookingId: string) => {
    const result = rateBooking(state, activeMember.id, bookingId, 5);
    if (!result.ok) {
      pushToast('error', result.message);
    }
  };

  const handleCreateOffer = (input: CreateOfferInput) => {
    const result = createOffer(state, input);
    if (result.ok) {
      setState(result.state);
      pushToast('success', result.message);
    }
    return { ok: result.ok, message: result.message };
  };

  const handleResetDemo = () => {
    const fresh = createSeedState(state.rollNumber);
    fresh.enteredApp = state.enteredApp;
    setState(fresh);
    setSelectedOfferId(null);
    setCancelTargetBooking(null);
    setRateTargetBooking(null);
    setCreateOfferOpen(false);
    pushToast('success', 'Demo data restored to initial balances, offers, and bookings.');
  };

  const handleUpdateRollNumber = (rollNumber: string) => {
    setState((prev) => ({ ...prev, rollNumber }));
    pushToast('success', `Roll number updated to ${rollNumber}.`);
  };

  if (!state.enteredApp) {
    return (
      <>
        <LandingPage
          state={state}
          onEnterWithMember={handleEnterWithMember}
          onUpdateRollNumber={handleUpdateRollNumber}
        />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F7F8FC] dark:bg-[#0B0E17] text-[#171A2B] dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        activeMember={activeMember}
        balance={getMemberBalance(state, activeMember.id)}
        rollNumber={state.rollNumber}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        onSwitchMemberLanding={() =>
          setState((prev) => ({ ...prev, enteredApp: false }))
        }
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopNavbar
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          members={state.members}
          activeMember={activeMember}
          onSelectMember={handleSelectMember}
          getBalance={(id) => getMemberBalance(state, id)}
          recentEntries={recentEntries}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
          {activeTab === 'overview' && (
            <OverviewView
              state={state}
              activeMember={activeMember}
              onChangeTab={setActiveTab}
              onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
              onUpdateRollNumber={handleUpdateRollNumber}
            />
          )}

          {activeTab === 'marketplace' && (
            <MarketplaceView
              state={state}
              activeMember={activeMember}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
              onAttemptOwnOffer={handleAttemptOwnOffer}
            />
          )}

          {activeTab === 'sessions' && (
            <MySessionsView
              state={state}
              activeMember={activeMember}
              onRequestCancel={(booking) => setCancelTargetBooking(booking)}
              onDirectCancelAttempt={handleDirectCancelAttempt}
              onRequestRate={(booking) => setRateTargetBooking(booking)}
              onAlreadyRatedClick={handleAlreadyRatedClick}
              onGoToMarketplace={() => setActiveTab('marketplace')}
            />
          )}

          {activeTab === 'wallet' && (
            <WalletView
              state={state}
              activeMember={activeMember}
              onGoToMarketplace={() => setActiveTab('marketplace')}
            />
          )}

          {activeTab === 'mentor' && (
            <MentorDeskView
              state={state}
              activeMember={activeMember}
              onOpenCreateOffer={() => setCreateOfferOpen(true)}
              onCompleteBooking={handleCompleteBooking}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              state={state}
              activeMember={activeMember}
              theme={theme}
              onChangeTheme={setTheme}
              onUpdateRollNumber={handleUpdateRollNumber}
              onSelectMember={handleSelectMember}
              onResetDemo={handleResetDemo}
            />
          )}
        </main>
      </div>

      {/* Floating Toast Notifications */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      {/* Modals */}
      {selectedOffer && (
        <BookingModal
          offer={selectedOffer}
          state={state}
          activeMemberId={activeMember.id}
          onClose={() => setSelectedOfferId(null)}
          onAttemptBook={handleAttemptBook}
          onGoToSessions={() => {
            setSelectedOfferId(null);
            setActiveTab('sessions');
          }}
        />
      )}

      {cancelTargetBooking && (
        <CancelSessionModal
          booking={cancelTargetBooking}
          onClose={() => setCancelTargetBooking(null)}
          onConfirmCancel={handleConfirmCancel}
        />
      )}

      {rateTargetBooking && (
        <RatingModal
          booking={rateTargetBooking}
          onClose={() => setRateTargetBooking(null)}
          onSubmitRating={handleRateBooking}
        />
      )}

      {createOfferOpen && (
        <CreateOfferModal
          mentorId={activeMember.id}
          mentorName={activeMember.name}
          onClose={() => setCreateOfferOpen(false)}
          onCreateOffer={handleCreateOffer}
        />
      )}
    </div>
  );
}
