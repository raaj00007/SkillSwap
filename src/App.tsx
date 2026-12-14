import { useCallback, useMemo, useState } from 'react';
import { useSkillSwapStore } from './hooks/useSkillSwapStore';
import { useToasts } from './hooks/useToasts';
import { Booking, NavTab, SkillOffer } from './types/skillswap';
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
import { ToastContainer } from './components/ToastContainer';

export default function App() {
  const { toasts, pushToast, dismissToast } = useToasts();
  const {
    state,
    theme,
    setTheme,
    activeMember,
    activeMemberLedger,
    getBalance,
    enterWithMember,
    selectMember,
    returnToMemberSelect,
    attemptOwnOffer,
    attemptBook,
    cancelSession,
    completeSession,
    rateSession,
    attemptRepeatedRating,
    publishOffer,
    resetDemo,
    updateRollNumber,
  } = useSkillSwapStore(pushToast);

  const [activeTab, setActiveTab] = useState<NavTab>('marketplace');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [cancelTargetBooking, setCancelTargetBooking] = useState<Booking | null>(null);
  const [rateTargetBooking, setRateTargetBooking] = useState<Booking | null>(null);
  const [createOfferOpen, setCreateOfferOpen] = useState(false);

  const selectedOffer: SkillOffer | null = useMemo(
    () =>
      selectedOfferId !== null
        ? state.offers.find((o) => o.id === selectedOfferId) ?? null
        : null,
    [state.offers, selectedOfferId]
  );

  const clearOpenModals = useCallback(() => {
    setSelectedOfferId(null);
    setCancelTargetBooking(null);
    setRateTargetBooking(null);
    setCreateOfferOpen(false);
  }, []);

  if (!state.enteredApp) {
    return (
      <>
        <LandingPage
          state={state}
          getBalance={getBalance}
          onEnterWithMember={(memberId) => {
            enterWithMember(memberId);
            setActiveTab('marketplace');
          }}
          onUpdateRollNumber={updateRollNumber}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F7F8FC] dark:bg-[#0B0E17] text-[#171A2B] dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#635BFF] focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Sidebar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        activeMember={activeMember}
        balance={getBalance(activeMember.id)}
        rollNumber={state.rollNumber}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        onSwitchMemberLanding={() => {
          clearOpenModals();
          returnToMemberSelect();
        }}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopNavbar
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          members={state.members}
          activeMember={activeMember}
          rollNumber={state.rollNumber}
          onSelectMember={(memberId) => {
            clearOpenModals();
            selectMember(memberId);
          }}
          getBalance={getBalance}
          recentEntries={activeMemberLedger}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 focus:outline-none"
        >
          {activeTab === 'overview' && (
            <OverviewView
              state={state}
              activeMember={activeMember}
              balance={getBalance(activeMember.id)}
              recentLedger={activeMemberLedger}
              onChangeTab={setActiveTab}
              onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
              onUpdateRollNumber={updateRollNumber}
            />
          )}

          {activeTab === 'marketplace' && (
            <MarketplaceView
              state={state}
              activeMember={activeMember}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
              onAttemptOwnOffer={attemptOwnOffer}
            />
          )}

          {activeTab === 'sessions' && (
            <MySessionsView
              state={state}
              activeMember={activeMember}
              onRequestCancel={setCancelTargetBooking}
              onDirectCancelAttempt={cancelSession}
              onRequestRate={setRateTargetBooking}
              onAlreadyRatedClick={attemptRepeatedRating}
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
              onCompleteBooking={completeSession}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              state={state}
              activeMember={activeMember}
              getBalance={getBalance}
              theme={theme}
              onChangeTheme={setTheme}
              onUpdateRollNumber={updateRollNumber}
              onSelectMember={(memberId) => {
                clearOpenModals();
                selectMember(memberId);
              }}
              onResetDemo={() => {
                clearOpenModals();
                resetDemo();
              }}
            />
          )}
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {selectedOffer && (
        <BookingModal
          offer={selectedOffer}
          state={state}
          activeMemberId={activeMember.id}
          balance={getBalance(activeMember.id)}
          onClose={() => setSelectedOfferId(null)}
          onAttemptBook={attemptBook}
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
          onConfirmCancel={cancelSession}
        />
      )}

      {rateTargetBooking && (
        <RatingModal
          booking={rateTargetBooking}
          onClose={() => setRateTargetBooking(null)}
          onSubmitRating={rateSession}
        />
      )}

      {createOfferOpen && (
        <CreateOfferModal
          mentorId={activeMember.id}
          mentorName={activeMember.name}
          onClose={() => setCreateOfferOpen(false)}
          onCreateOffer={publishOffer}
        />
      )}
    </div>
  );
}
