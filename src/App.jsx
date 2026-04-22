import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Network, PlusCircle, Users, Activity, MapPin, Clock, CheckCircle, X, Navigation, Download, Wifi, WifiOff, Globe, Loader2, Search } from 'lucide-react';
import { mockVolunteers, mockCategories } from './data/mockData';
import { DatabaseAPI } from './data/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useTranslation } from 'react-i18next';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// --- PERSISTENT STATE MANAGEMENT ---
const AppContext = createContext();

function AppProvider({ children }) {
  const [needs, setNeeds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineQueue, setOfflineQueue] = useState([]);

  // Database Initialization Logic
  useEffect(() => {
    let mounted = true;
    DatabaseAPI.getNeeds().then(data => {
      if (mounted) {
        setNeeds(data);
        setIsLoading(false);
      }
    });

    const savedQueue = localStorage.getItem('offlineNeedsQueue');
    if (savedQueue) setOfflineQueue(JSON.parse(savedQueue));

    return () => { mounted = false; };
  }, []);

  // Offline Syncing Logic
  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      if (offlineQueue.length > 0) {
        // Sequentially save offline queue directly to our Persistent Database
        setIsLoading(true);
        let updatedDatabase = needs;
        for (const offlineNeed of offlineQueue) {
            updatedDatabase = await DatabaseAPI.addNeed(offlineNeed);
        }
        
        setNeeds(updatedDatabase);
        setOfflineQueue([]);
        localStorage.removeItem('offlineNeedsQueue');
        setIsLoading(false);
        alert(`${offlineQueue.length} offline reports synced successfully to Database!`);
      }
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [offlineQueue, needs]);

  const addNeed = async (newNeed) => {
    if (!isOnline) {
      const updatedQueue = [...offlineQueue, newNeed];
      setOfflineQueue(updatedQueue);
      localStorage.setItem('offlineNeedsQueue', JSON.stringify(updatedQueue));
      // Optimistic UI Update
      setNeeds([newNeed, ...needs]);
    } else {
      setIsLoading(true);
      const newDatabaseState = await DatabaseAPI.addNeed(newNeed);
      setNeeds(newDatabaseState);
      setIsLoading(false);
    }
  };

  const assignVolunteerToTask = async (needId) => {
     setIsLoading(true);
     const newDatabaseState = await DatabaseAPI.assignVolunteer(needId);
     setNeeds(newDatabaseState);
     setIsLoading(false);
  }

  const exportCSV = () => {
    const headers = "ID,Title,Category,Status,Urgency,Location,Lat,Lng\n";
    const rows = needs.map(n => `"${n.id}","${n.title}","${n.category}","${n.status}","${n.urgency}","${n.location}","${n.lat||''}","${n.lng||''}"`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `needs_export_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  return (
    <AppContext.Provider value={{ needs, isOnline, offlineQueue, isLoading, addNeed, assignVolunteerToTask, exportCSV }}>
        {children}
    </AppContext.Provider>
  );
}


// --- COMPONENTS ---
function Badge({ type, children }) {
  const getBadgeClass = () => {
    switch (type) {
      case 'critical': return 'badge badge-critical';
      case 'high': return 'badge badge-high';
      case 'normal': return 'badge badge-medium';
      default: return 'badge badge-medium';
    }
  };
  return <span className={getBadgeClass()}>{children}</span>;
}

function NewNeedForm({ onClose }) {
  const { t } = useTranslation();
  const { addNeed, isOnline } = useContext(AppContext);
  const [formData, setFormData] = useState({
    title: '', category: mockCategories[0], location: '', pincode: '', urgency: 'normal', volunteersNeeded: 1, description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    let lat = 20.5937;
    let lng = 78.9629; 
    
    if (formData.pincode && isOnline) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?postalcode=${formData.pincode}&country=india&format=json`);
        const data = await res.json();
        if(data && data.length > 0) {
          lat = parseFloat(data[0].lat);
          lng = parseFloat(data[0].lon);
        }
      } catch (err) {
        console.error("Failed to fetch coordinates from pincode", err);
      }
    }
    
    addNeed({
      ...formData,
      id: `n${Date.now()}`,
      status: 'open',
      lat, lng,
      location: formData.pincode ? `${formData.location} (Pin: ${formData.pincode})` : formData.location,
      distance: Math.floor(Math.random() * 10),
      score: formData.urgency === 'critical' ? 95 : formData.urgency === 'high' ? 75 : 45,
      volunteersAssigned: 0,
      reportedAt: new Date().toISOString()
    });
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '600px' }}>
        <div className="flex-between mb-6">
          <div className="flex-center gap-2">
            <h2 className="text-2xl font-bold">{t('form.new_report')}</h2>
            {!isOnline && <Badge type="critical">{t('form.offline_warning')}</Badge>}
          </div>
          <button type="button" className="btn-outline btn" style={{ padding: '0.5rem' }} onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="flex-column gap-4">
          <div className="form-group">
            <label>{t('form.title_label')}</label>
            <input required type="text" className="form-control" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g., Debris Cleanup at Main St" />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>{t('form.category_label')}</label>
              <select className="form-control" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                {mockCategories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>{t('form.urgency_label')}</label>
              <select className="form-control" value={formData.urgency} onChange={e => setFormData({...formData, urgency: e.target.value})}>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>{t('form.location_label')}</label>
              <input required type="text" className="form-control" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g., Connaught Place" />
            </div>
            <div className="form-group">
              <label>Pincode (India)</label>
              <input required type="text" className="form-control" value={formData.pincode} onChange={e => setFormData({...formData, pincode: e.target.value})} placeholder="e.g., 110001" />
            </div>
          </div>
          <div className="form-group">
            <label>{t('form.volunteers_needed')}</label>
            <input required type="number" min="1" className="form-control" value={formData.volunteersNeeded} onChange={e => setFormData({...formData, volunteersNeeded: Number(e.target.value)})} />
          </div>
          <div className="form-group">
             <label>{t('form.description')}</label>
             <textarea required className="form-control" rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Provide additional details..."></textarea>
          </div>
          <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ alignSelf: 'flex-end', marginTop: '1rem' }}>
            {isSubmitting ? 'Saving...' : t('form.save_report')}
          </button>
        </form>
      </div>
    </div>
  );
}

function SmartMatchPanel({ need, onClose, onAssign }) {
  const { t } = useTranslation();
  const sortedVolunteers = [...mockVolunteers].sort((a, b) => b.matchScore - a.matchScore);
  
  return (
    <div className="glass-card" style={{ borderLeft: '4px solid var(--primary)', position: 'relative' }}>
      <button className="btn-outline btn" style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '0.4rem' }} onClick={onClose}><X size={16}/></button>
      <h3 className="text-xl font-bold mb-2">{t('smart_match.title')}: {need.title}</h3>
      <p className="text-muted mb-4 text-sm">{t('smart_match.subtitle')}</p>
      <div className="flex-column gap-4">
        {sortedVolunteers.map(vol => (
          <div key={vol.id} className="glass-card glass-card-interactive" style={{ padding: '1rem' }}>
            <div className="flex-between mb-2">
              <div className="font-semibold">{vol.name}</div>
              <div className="text-success font-bold">{vol.matchScore}% {t('smart_match.match')}</div>
            </div>
            <div className="flex-column gap-2 mb-4">
              <div className="text-sm text-muted flex-center gap-2" style={{ justifyContent: 'flex-start' }}><MapPin size={14} /> {vol.distance} {t('smart_match.miles_away')}</div>
              <div className="text-sm text-muted">{t('smart_match.skills')}: {vol.skills.join(', ')}</div>
            </div>
            <button className="btn btn-outline" style={{ width: '100%' }} onClick={() => onAssign(need.id, vol)}>{t('smart_match.assign')}</button>
          </div>
        ))}
      </div>
    </div>
  );
}


// --- PAGES ---
function CoordinatorDashboard() {
  const { t } = useTranslation();
  const { needs, exportCSV, assignVolunteerToTask } = useContext(AppContext);
  const [showForm, setShowForm] = useState(false);
  const [selectedNeed, setSelectedNeed] = useState(null);

  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]);
  const [mapZoom, setMapZoom] = useState(5);
  const [pincodeSearch, setPincodeSearch] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const activeNeeds = needs.filter(n => n.status === 'open');
  const urgentCount = needs.filter(n => n.urgency === 'critical').length;

  const handlePincodeSearch = async () => {
    if(!pincodeSearch.trim()) return;
    setIsSearching(true);
    try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?postalcode=${pincodeSearch}&country=india&format=json`);
        const data = await res.json();
        if(data && data.length > 0) {
            setMapCenter([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
            setMapZoom(13);
        } else {
            alert('Location not found for this pincode.');
        }
    } catch(err) {
        console.error("Search failed:", err);
    }
    setIsSearching(false);
  };

  return (
    <div className="flex-column gap-6">
      <div className="flex-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('coordinator.title')}</h1>
          <p className="text-muted">{t('coordinator.subtitle')}</p>
        </div>
        <div className="flex-center gap-4">
          <button className="btn btn-outline text-muted" onClick={exportCSV}>
             <Download size={20} /> {t('coordinator.export_csv')}
          </button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <PlusCircle size={20} /> {t('coordinator.report_need')}
          </button>
        </div>
      </div>

      {showForm && <NewNeedForm onClose={() => setShowForm(false)} />}
      
      <div className="grid-3 mb-6">
        <div className="glass-card flex-column gap-2">
          <div className="flex-between text-muted">
            <span className="font-semibold text-lg">{t('coordinator.active_reports')}</span>
            <Activity size={24} color="var(--primary)" />
          </div>
          <h2 className="text-3xl font-bold">{activeNeeds.length}</h2>
        </div>
        <div className="glass-card flex-column gap-2">
          <div className="flex-between text-muted">
            <span className="font-semibold text-lg">{t('coordinator.critical_urgency')}</span>
            <Activity size={24} color="var(--danger)" />
          </div>
          <h2 className="text-3xl font-bold">{urgentCount}</h2>
        </div>
        <div className="glass-card flex-column gap-2">
          <div className="flex-between text-muted">
            <span className="font-semibold text-lg">{t('coordinator.deployed_volunteers')}</span>
            <Users size={24} color="var(--success)" />
          </div>
          <h2 className="text-3xl font-bold">{needs.reduce((acc, curr) => acc + curr.volunteersAssigned, 0)}</h2>
        </div>
      </div>

      <div className="glass-card mb-6" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }} className="flex-between">
            <h3 className="text-xl font-semibold">{t('coordinator.geographic_heatmap')}</h3>
            <div className="flex-center gap-2">
                <input 
                    type="text" 
                    placeholder="Search Pincode..." 
                    className="form-control" 
                    style={{ minWidth: '200px' }}
                    value={pincodeSearch}
                    onChange={(e) => setPincodeSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handlePincodeSearch()}
                />
                <button className="btn btn-primary" style={{ padding: '0.6rem' }} onClick={handlePincodeSearch} disabled={isSearching}>
                    {isSearching ? <Loader2 size={16} className="spin-animation" style={{ animation: 'spin 1.5s linear infinite' }} /> : <Search size={16} />}
                </button>
            </div>
        </div>
        <div style={{ height: '350px', width: '100%', filter: 'invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%)' }}>
           <MapContainer key={`${mapCenter[0]}-${mapCenter[1]}-${mapZoom}`} center={mapCenter} zoom={mapZoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {activeNeeds.map(n => n.lat && n.lng ? (
              <Marker key={n.id} position={[n.lat, n.lng]}>
                <Popup>
                  <strong>{n.title}</strong><br/>
                  Urgency: {n.urgency}<br/>
                  {n.location}
                </Popup>
              </Marker>
            ) : null)}
          </MapContainer>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: selectedNeed ? '1.5fr 1fr' : '1fr' }}>
        <div className="flex-column gap-4">
          <h3 className="text-xl font-semibold mb-2">{t('coordinator.prioritized_queue')}</h3>
          {activeNeeds.sort((a,b) => b.score - a.score).map(need => (
             <div key={need.id} className="glass-card glass-card-interactive" onClick={() => setSelectedNeed(need)}>
              <div className="flex-between mb-2">
                <div className="flex-center gap-4">
                  <span className="text-xl font-bold">{need.score}</span>
                  <div>
                    <h4 className="font-semibold text-lg">{need.title}</h4>
                    <p className="text-sm text-muted">{need.location}</p>
                  </div>
                </div>
                <Badge type={need.urgency}>{need.urgency}</Badge>
              </div>
              <div className="flex-between mt-4 border-top pt-2">
                <div className="text-sm">
                  <span className="text-muted">{t('coordinator.staffing')}: </span> 
                  <span className={need.volunteersAssigned >= need.volunteersNeeded ? "text-success font-semibold" : "text-warning font-semibold"}>
                    {need.volunteersAssigned} / {need.volunteersNeeded}
                  </span>
                </div>
                {need.volunteersAssigned < need.volunteersNeeded && (
                    <button className="btn btn-outline" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }} onClick={(e) => { e.stopPropagation(); setSelectedNeed(need); }}>{t('coordinator.find_match')}</button>
                )}
              </div>
            </div>
          ))}
        </div>

        {selectedNeed && (
          <div>
            <SmartMatchPanel need={selectedNeed} onClose={() => setSelectedNeed(null)} onAssign={(needId, vol) => { 
                assignVolunteerToTask(needId);
                setSelectedNeed(null); 
            }} />
          </div>
        )}
      </div>
    </div>
  );
}

function VolunteerFeed() {
  const { t } = useTranslation();
  const { needs, assignVolunteerToTask } = useContext(AppContext);
  const currentUser = mockVolunteers[0];

  return (
    <div className="flex-column gap-6">
      <div className="flex-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('volunteer.title')}</h1>
          <p className="text-muted">{t('volunteer.subtitle')}</p>
        </div>
        <div className="glass-card" style={{ padding: '0.75rem 1.5rem' }}>
          <div className="font-semibold">{currentUser.name}</div>
          <div className="text-success text-sm">{currentUser.skills.length} {t('volunteer.verified_skills')}</div>
        </div>
      </div>
      
      <div className="flex-column gap-4">
        {needs.filter(n => n.status === 'open').map(need => (
          <div key={need.id} className="glass-card glass-card-interactive">
            <div className="flex-between mb-4">
              <div className="flex-column gap-1">
                <h3 className="text-xl font-bold">{need.title}</h3>
                <span className="text-primary text-sm font-semibold">{need.category}</span>
              </div>
              <Badge type={need.urgency}>{need.urgency}</Badge>
            </div>
            <p className="text-muted mb-6">{need.description}</p>
            <div className="flex-between">
              <div className="flex-column gap-1">
                <div className="text-muted font-semibold text-sm flex-center gap-2" style={{ justifyContent: 'flex-start' }}><Navigation size={14}/> {need.distance} {t('volunteer.miles_away')}</div>
                <div className="text-muted font-semibold text-sm flex-center gap-2" style={{ justifyContent: 'flex-start' }}><Clock size={14}/> {need.volunteersNeeded - need.volunteersAssigned} {t('volunteer.spots_remaining')}</div>
              </div>
              <button className="btn btn-primary" onClick={() => assignVolunteerToTask(need.id)}><CheckCircle size={18} /> {t('volunteer.accept_task')}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


// --- MAIN APP ---
function App() {
  const { t, i18n } = useTranslation();
  
  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'es' : 'en');
  };

  return (
    <AppProvider>
      <BrowserRouter>
        <div className="app-container">
          <AppContext.Consumer>
            {({ isOnline, offlineQueue, isLoading }) => (
              <>
              <nav className="navbar">
                <div className="brand">
                  <Network /> SmartAlloc
                </div>
                <div className="flex-center gap-6">
                  <div className="nav-links">
                    <NavLink to="/coordinator" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>{t('app.coordinator_view')}</NavLink>
                    <NavLink to="/volunteer" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>{t('app.volunteer_view')}</NavLink>
                  </div>
                  <div className="flex-center gap-4">
                     <button title="Toggle Language (EN/ES)" className="btn-outline btn" style={{ padding: '0.4rem', borderRadius: '50%' }} onClick={toggleLanguage}>
                        <Globe size={18} />
                        <span className="text-sm font-bold ml-1">{i18n.language.toUpperCase()}</span>
                     </button>
                    <div className="flex-center gap-2 text-sm font-semibold" style={{ color: isOnline ? 'var(--success)' : 'var(--danger)', padding: '0.25rem 0.75rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px' }}>
                      {isOnline ? <><Wifi size={16} /> {t('app.online')}</> : <><WifiOff size={16} /> {t('app.offline')} {offlineQueue.length > 0 && `(${offlineQueue.length} ${t('app.pending')})`}</>}
                    </div>
                  </div>
                </div>
              </nav>

              <main className="main-content">
                {isLoading ? (
                  <div className="flex-center flex-column gap-4" style={{ height: '60vh', color: 'var(--primary)' }}>
                    <Loader2 size={64} className="spin-animation" style={{ animation: 'spin 1.5s linear infinite' }} />
                    <p className="text-xl font-bold">Synchronizing with Database...</p>
                    <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                  </div>
                ) : (
                  <Routes>
                    <Route path="/" element={<Navigate to="/coordinator" replace />} />
                    <Route path="/coordinator" element={<CoordinatorDashboard />} />
                    <Route path="/volunteer" element={<VolunteerFeed />} />
                  </Routes>
                )}
              </main>
              </>
            )}
          </AppContext.Consumer>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
