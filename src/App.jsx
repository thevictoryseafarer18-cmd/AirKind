import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CITIES, DEFAULT_PROFILE, SOURCES, buildPlan, getDemoAir, guidedResponse, normalizeProfile } from '../shared/airkind.js';
import { Brand, Icon, Toast, downloadText, useStoredState } from './components/Ui.jsx';
import { Dashboard } from './components/Dashboard.jsx';
import { PlanView, GuidesView, CommunityView } from './components/Views.jsx';
import ChatView from './components/Chat.jsx';
import { PreferencesDialog, LocationDialog, AirDetailsDialog, TaskDialog, FootprintDialog, SourcesDialog, NotesDialog, CreateDialog } from './components/Dialogs.jsx';

const viewTitles = { overview: 'Overview', plan: 'My daily plan', assistant: 'Air assistant', community: 'Community', guides: 'Tips & guides' };
const localDay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const newId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function App() {
  const [storedProfile, setProfile] = useStoredState('airkind.profile.v1', DEFAULT_PROFILE);
  const profile = useMemo(() => normalizeProfile(storedProfile), [storedProfile]);
  const city = CITIES.find(c => c.id === profile.cityId) || CITIES[0];
  const [air, setAir] = useState(() => getDemoAir(city));
  const [today, setToday] = useState(localDay);
  const [completion, setCompletion] = useStoredState('airkind.progress.v1', () => ({ day: localDay(), ids: [] }));
  const completed = completion?.day === today && Array.isArray(completion.ids) ? completion.ids : [];
  const [savedRaw, setSaved] = useStoredState('airkind.guides.v1', []);
  const saved = Array.isArray(savedRaw) ? savedRaw : [];
  const [pledgesRaw, setPledges] = useStoredState('airkind.pledges.v1', []);
  const pledges = Array.isArray(pledgesRaw) ? pledgesRaw : [];
  const [customRaw, setCustomSteps] = useStoredState('airkind.steps.v1', []);
  const customSteps = Array.isArray(customRaw) ? customRaw : [];
  const [ideasRaw, setCustomIdeas] = useStoredState('airkind.ideas.v1', []);
  const customIdeas = Array.isArray(ideasRaw) ? ideasRaw : [];
  const basePlan = useMemo(() => buildPlan(profile, air, city), [profile, air, city]);
  const plan = [...basePlan, ...customSteps];
  const [activeView, setActiveView] = useState('overview');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const toastTimer = useRef();
  const [config, setConfig] = useState({ aiEnabled: false });
  const [airLoading, setAirLoading] = useState(false);
  const airRequest = useRef(0);
  const [messages, setMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatRequest = useRef(0);
  const chatBusy = useRef(false);
  const chatAbort = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/config', { signal: controller.signal }).then(r => r.ok ? r.json() : Promise.reject()).then(c => setConfig({ aiEnabled: c.aiEnabled === true })).catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => { airRequest.current += 1; setAir(getDemoAir(city)); setAirLoading(false); }, [city.id]);
  useEffect(() => { document.title = `${viewTitles[activeView]} · Airkind`; }, [activeView]);
  useEffect(() => { const timer = setInterval(() => setToday(localDay()), 60000); return () => clearInterval(timer); }, []);
  useEffect(() => () => { clearTimeout(toastTimer.current); chatAbort.current?.abort(); }, []);
  useEffect(() => {
    if (!mobileMenu) return;
    const listener = event => { if (event.key === 'Escape') setMobileMenu(false); };
    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }, [mobileMenu]);

  function notify(message) { setToast(message); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(''), 4700); }
  function navigate(view) { setActiveView(view); setMobileMenu(false); window.scrollTo({ top: 0, behavior: 'instant' }); }
  function toggleComplete(id) {
    const already = completed.includes(id);
    setCompletion({ day: today, ids: already ? completed.filter(x => x !== id) : [...completed, id] });
    notify(already ? 'No pressure. Your step is ready whenever you are.' : 'One thoughtful little step. Nicely done.');
  }
  function toggleSaved(id) { const wasSaved = saved.includes(id); setSaved(wasSaved ? saved.filter(x => x !== id) : [...saved, id]); notify(wasSaved ? 'Guide removed from your saved collection.' : 'A little wisdom, saved for later.'); }
  function togglePledge(id) { const exists = pledges.includes(id); setPledges(exists ? pledges.filter(x => x !== id) : [...pledges, id]); notify(exists ? 'Private pledge removed. Find what works for you.' : 'Pledge saved in this browser. Nothing has been published.'); }
  function resetChat() { chatRequest.current += 1; chatAbort.current?.abort(); chatBusy.current = false; setChatLoading(false); setMessages([]); }
  function saveProfile(draft) {
    setProfile(normalizeProfile(draft)); setCompletion({ day: today, ids: [] }); resetChat();
    if (modal?.goToPlan) navigate('plan');
    setModal(null); notify('A little more you. Your plan and assistant context are refreshed.');
  }
  function changeCity(id) {
    if (profile.cityId !== id) { setProfile({ ...profile, cityId: id }); setCompletion({ day: today, ids: [] }); resetChat(); }
    setModal(null);
    const name = CITIES.find(c => c.id === id).name;
    notify(profile.cityId !== id ? `Your everyday is now set to ${name}. Showing sample air data.` : `You’re already set to ${name}. Your air snapshot is unchanged.`);
  }
  async function fetchCurrentAir() {
    const request = ++airRequest.current;
    setAirLoading(true);
    try {
      const response = await fetch(`/api/air?city=${encodeURIComponent(city.id)}`, { signal: AbortSignal.timeout(16000) });
      const data = await response.json();
      if (!response.ok || !Number.isFinite(data.aqi)) throw new Error(data.error || 'Could not load a current estimate.');
      if (request === airRequest.current) { setAir(data); notify('Current city-level model estimate loaded. Now using the US AQI scale.'); }
    } catch (error) {
      if (request === airRequest.current) notify(error.message?.startsWith('The current air') ? error.message : 'Current estimates are unavailable. Your existing snapshot has not changed.');
    } finally { if (request === airRequest.current) setAirLoading(false); }
  }
  function useDemoAir() { airRequest.current += 1; setAirLoading(false); setAir(getDemoAir(city)); notify('Back to the clearly labeled winter demo scenario.'); }
  async function sendMessage(text) {
    if (!text.trim() || chatBusy.current) return;
    chatBusy.current = true; setChatLoading(true);
    const request = ++chatRequest.current;
    const nextMessages = [...messages, { id: newId(), role: 'user', content: text.trim() }];
    setMessages(nextMessages);
    const safetyReply = guidedResponse(text, profile, air, city);
    if (/urgent medical help/.test(safetyReply.text)) {
      setMessages([...nextMessages, { id: newId(), role: 'assistant', content: safetyReply.text, mode: safetyReply.mode, sources: safetyReply.sources }]);
      chatBusy.current = false; setChatLoading(false);
      return;
    }
    chatAbort.current = new AbortController();
    const timer = setTimeout(() => chatAbort.current?.abort(), 42000);
    let result;
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: chatAbort.current.signal,
        body: JSON.stringify({ messages: nextMessages.slice(-19).map(({ role, content }) => ({ role, content })), profile, air: { aqi: air.aqi, scale: air.scale, isLive: air.isLive } }),
      });
      const data = await response.json();
      if (typeof data.text !== 'string') throw new Error('Assistant unavailable');
      result = data;
    } catch {
      result = { ...guidedResponse(text, profile, air, city), notice: 'Showing local guided-preview advice. The generative service is not connected.' };
    } finally { clearTimeout(timer); }
    if (request !== chatRequest.current) return;
    setMessages(prev => [...prev, { id: newId(), role: 'assistant', content: result.text, mode: result.mode, sources: result.sources || [] }]);
    if (result.notice) notify(result.notice);
    chatBusy.current = false; setChatLoading(false);
  }
  function openGuide(tip) {
    const detail = tip.details || basePlan.find(task => task.id === tip.planId);
    setModal({ type: 'task', task: { ...detail, title: tip.title, description: tip.summary }, tipId: tip.id });
  }
  function createEntry(entry) {
    if (modal.type === 'idea') {
      setCustomIdeas([...customIdeas, { ...entry, id: `idea-${newId()}`, private: true, category: 'YOUR NEIGHBORHOOD IDEA', icon: 'sprout', tone: 'sage', members: 0 }]);
      notify('Your little idea is saved privately. Nothing was posted online.');
    } else {
      setCustomSteps([...customSteps, { ...entry, id: `step-${newId()}`, category: 'Your own little step', icon: 'leaf', tone: 'sage', impact: 'A thoughtful personal choice', co2: 0, steps: [entry.description || entry.title], why: 'This is your own action. Choose a routine that is safe, practical, and useful for your household.', note: 'Custom actions are not assessed for health or environmental benefit. No numerical savings are assigned. Check official local advice for air-quality decisions.', sources: [] }]);
      notify('A little more room for what matters to you. Step added.');
    }
    setModal(null);
  }
  function exportPlan() {
    const content = `AIRKIND · YOUR LITTLE PLAN\n${today} · ${city.name}, ${city.country}\n\nAir snapshot: ${air.aqi} ${air.scale}\n${air.isLive ? `Model estimate from ${air.source}; retrieved ${air.updatedAt}. Not a street-level sensor.` : 'ILLUSTRATIVE DEMO DATA. Not a current reading or forecast.'}\n\n${plan.map(task => `${completed.includes(task.id) ? '[x]' : '[ ]'} ${task.time.toUpperCase()} · ${task.title}\n${task.description}\n\n${task.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nWhy it helps: ${task.why}\nKeep in mind: ${task.note}`).join('\n\n----------------------------------------\n\n')}\n\nGENERAL EDUCATION, NOT MEDICAL ADVICE. For severe breathing trouble or chest pain, seek urgent care. Consult current official local air-quality guidance.\n\nSources:\n${Object.values(SOURCES).map(s => `${s.name}: ${s.url}`).join('\n')}\n\nA little better, with every breath.\nairkind.\n`;
    downloadText(`airkind-plan-${today}.txt`, content); notify('Your take-along plan is ready. A little guidance, wherever you go.');
  }
  const closeModal = () => setModal(null);
  const openPreferences = (goToPlan = false) => setModal({ type: 'profile', goToPlan });
  const navItems = [['overview', 'home', 'Overview'], ['plan', 'calendar', 'My daily plan'], ['assistant', 'sparkles', 'Air assistant'], ['community', 'users', 'Community'], ['guides', 'bookmark', 'Tips & guides']];

  return <div className="app-shell"><a className="skip-link" href="#main-content">Skip to content</a>{mobileMenu && <button className="sidebar-backdrop" onClick={() => setMobileMenu(false)} aria-label="Close navigation" />}
    <aside className={`sidebar ${mobileMenu ? 'mobile-open' : ''}`} aria-label="Main navigation"><button className="brand-button" onClick={() => navigate('overview')} aria-label="Airkind home"><Brand /></button><span className="brand-tagline">a little better, together.</span><nav><div className="nav-section-label">YOUR SPACE</div>{navItems.map(([id, icon, label], i) => <React.Fragment key={id}>{i === 3 && <div className="nav-section-label explore-label">A LITTLE BEYOND</div>}<button onClick={() => navigate(id)} className={`nav-link ${activeView === id ? 'active' : ''}`} aria-current={activeView === id ? 'page' : undefined} aria-label={label} title={label}><Icon name={icon} size={20} /><span>{label}</span>{id === 'plan' && <span className="nav-count">{plan.length}</span>}{id === 'assistant' && <span className="nav-ai">✧</span>}{id === 'guides' && saved.length > 0 && <span className="nav-count">{saved.length}</span>}</button></React.Fragment>)}</nav><div className="sidebar-bottom"><div className="sidebar-kind-card"><div className="sidebar-plant"><svg width="71" height="76" viewBox="0 0 71 76" fill="none" aria-hidden="true"><circle cx="36" cy="36" r="31" fill="#e8ecd9"/><path d="M36 69V28" stroke="#5c7950" strokeWidth="2"/><path d="M36 50C18 54 9 42 12 30c17-1 27 7 24 20Z" fill="#839c67"/><path d="M36 38C32 17 42 8 56 7c6 18-4 31-20 31Z" fill="#456b4d"/><path d="M36 62c-1-16 7-26 23-24 0 17-8 26-23 24Z" fill="#b0bd7e"/><path d="m36 48-16-10m16-1L48 19m-12 41 16-13" stroke="#e8ecd9" strokeWidth="1.4" strokeLinecap="round"/></svg><span>✧</span></div><h3>Small steps.<br />Shared tomorrows.</h3><p>You don’t have to do it all.<br />Let’s find your little thing.</p><button onClick={() => navigate('assistant')}>Ask Airkind<Icon name="arrowUp" size={15} /></button></div><button className="sidebar-source-link" onClick={() => setModal({ type: 'sources' })}><Icon name="help" size={17} /><span>A little help & transparency</span></button><button className="household-button" onClick={() => openPreferences()}><span className="household-avatar">{(profile.name?.[0] || 'A').toUpperCase()}<span /></span><span><strong>{profile.name ? `${profile.name}’s space` : 'Your household'}</strong><small>Make it personal</small></span><Icon name="settings" size={17} /></button></div></aside>
    <div className="main-shell"><header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation" aria-expanded={mobileMenu}><Icon name="menu" /></button><span className="topbar-sun"><Icon name="sun" size={19} strokeWidth={1.4} /></span><span>Your everyday air companion</span></div><div className="topbar-right"><button className="topbar-location" onClick={() => setModal({ type: 'location' })}><Icon name="location" size={16} /><span>{city.name}, {city.short}</span><Icon name="chevron" size={13} /></button><span className="topbar-divider" /><button className="icon-button notification-button" aria-label="Your Airkind notes" onClick={() => setModal({ type: 'notes' })}><Icon name="bell" size={20} /><i /></button><button className="topbar-avatar" onClick={() => openPreferences()} aria-label="Your household preferences">{(profile.name?.[0] || 'A').toUpperCase()}</button></div></header>
      <main id="main-content" tabIndex="-1">
        {activeView === 'overview' && <Dashboard city={city} air={air} profile={profile} plan={basePlan} completed={completed} onLocation={() => setModal({ type: 'location' })} onAirDetails={() => setModal({ type: 'air' })} onPersonalize={() => openPreferences(true)} onComplete={toggleComplete} onDetails={task => setModal({ type: 'task', task })} navigate={navigate} onFootprint={() => setModal({ type: 'footprint' })} />}
        {activeView === 'plan' && <PlanView plan={plan} completed={completed} profile={profile} city={city} air={air} onComplete={toggleComplete} onDetails={task => setModal({ type: 'task', task })} onPersonalize={() => openPreferences()} onCreate={() => setModal({ type: 'step' })} onExport={exportPlan} navigate={navigate} />}
        {activeView === 'assistant' && <ChatView messages={messages} loading={chatLoading} onSend={sendMessage} onReset={resetChat} city={city} air={air} profile={profile} aiEnabled={config.aiEnabled} onPersonalize={() => openPreferences()} onSources={() => setModal({ type: 'sources' })} onAirDetails={() => setModal({ type: 'air' })} notify={notify} />}
        {activeView === 'guides' && <GuidesView saved={saved} onSave={toggleSaved} onOpen={openGuide} />}
        {activeView === 'community' && <CommunityView city={city} pledges={pledges} customIdeas={customIdeas} onPledge={togglePledge} onCreate={() => setModal({ type: 'idea' })} navigate={navigate} />}
      </main>
    </div>
    {activeView !== 'assistant' && <button className="floating-assistant" onClick={() => navigate('assistant')}><Icon name="sparkles" size={17} /><span>A little help from Airkind</span><span className="floating-arrow"><Icon name="arrowUp" size={14} /></span></button>}
    <Toast message={toast} onClose={() => setToast('')} />
    {modal?.type === 'profile' && <PreferencesDialog profile={profile} onClose={closeModal} onSave={saveProfile} />}
    {modal?.type === 'location' && <LocationDialog city={city} onSelect={changeCity} onClose={closeModal} />}
    {modal?.type === 'air' && <AirDetailsDialog air={air} city={city} loading={airLoading} onFetch={fetchCurrentAir} onDemo={useDemoAir} onClose={closeModal} />}
    {modal?.type === 'task' && <TaskDialog task={modal.task} complete={completed.includes(modal.task.id)} onComplete={!modal.tipId ? toggleComplete : null} saved={saved.includes(modal.tipId)} onSave={modal.tipId ? () => toggleSaved(modal.tipId) : null} onClose={closeModal} />}
    {modal?.type === 'footprint' && <FootprintDialog profile={profile} plan={plan} completed={completed} onClose={closeModal} />}
    {modal?.type === 'sources' && <SourcesDialog onClose={closeModal} aiEnabled={config.aiEnabled} />}
    {modal?.type === 'notes' && <NotesDialog onClose={closeModal} onAir={() => setModal({ type: 'air' })} onPlan={() => { closeModal(); navigate('plan'); }} />}
    {['idea', 'step'].includes(modal?.type) && <CreateDialog type={modal.type} onCreate={createEntry} onClose={closeModal} />}
  </div>;
}
