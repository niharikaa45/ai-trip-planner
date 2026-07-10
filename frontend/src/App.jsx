import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const defaultForm = {
  destination: '',
  startDate: '',
  endDate: '',
  budget: '',
  travelers: '2',
  tripType: 'Friends',
  interests: ['Adventure'],
  accommodation: 'Hotel',
};

function App() {
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [tripForm, setTripForm] = useState(defaultForm);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [savedTrips, setSavedTrips] = useState([]);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [weatherForecast, setWeatherForecast] = useState(null);
  const [editingTripId, setEditingTripId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [darkMode, setDarkMode] = useState(true);
  const API_URL = "http://localhost:5000/api/trips";

  const api = axios.create({ baseURL: API_URL });

  const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (token) {
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      fetchTrips();
    }
  }, [token]);

  async function fetchTrips() {
    if (!token) return;

    try {
      const { data } = await api.get('/api/trips', { headers: authHeaders });
      setSavedTrips(data);
    } catch (error) {
      console.error(error);
    }
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setLoading(true);

    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = authMode === 'login'
        ? { email: authForm.email, password: authForm.password }
        : authForm;

      const { data } = await api.post(endpoint, payload);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      toast.success(authMode === 'login' ? 'Welcome back!' : 'Account created successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateTrip(event) {
    event.preventDefault();

    if (!token) {
      toast.error('Please sign in before creating a trip.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...tripForm,
        budget: Number(tripForm.budget || 1500),
        travelers: Number(tripForm.travelers || 1),
      };

      const { data } = await api.post('/api/trips/generate', payload, { headers: authHeaders });
      setGeneratedPlan(data.plan);
      setWeatherForecast(data.weather);
      toast.success('Your AI itinerary is ready.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to generate the itinerary right now.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveTrip() {
    if (!generatedPlan) {
      toast.error('Generate a plan before saving it.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...tripForm,
        budget: Number(tripForm.budget || 1500),
        travelers: Number(tripForm.travelers || 1),
        interests: tripForm.interests,
        aiPlan: generatedPlan,
      };

      if (editingTripId) {
        await api.put(`/api/trips/${editingTripId}`, payload, { headers: authHeaders });
        toast.success('Trip updated.');
      } else {
        await api.post('/api/trips', payload, { headers: authHeaders });
        toast.success('Trip saved successfully.');
      }

      setEditingTripId(null);
      setTripForm(defaultForm);
      setGeneratedPlan(null);
      setWeatherForecast(null);
      await fetchTrips();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save the trip.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteTrip(tripId) {
    if (!window.confirm('Delete this itinerary?')) return;

    try {
      await api.delete(`/api/trips/${tripId}`, { headers: authHeaders });
      toast.success('Trip removed.');
      await fetchTrips();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete the trip.');
    }
  }

  function handleEditTrip(trip) {
    setEditingTripId(trip._id || trip.id);
    setTripForm({
      destination: trip.destination || '',
      startDate: trip.startDate?.slice(0, 10) || '',
      endDate: trip.endDate?.slice(0, 10) || '',
      budget: trip.budget || '',
      travelers: trip.travelers || '2',
      tripType: trip.tripType || 'Friends',
      interests: trip.interests || ['Adventure'],
      accommodation: trip.accommodation || 'Hotel',
    });
    setGeneratedPlan(trip.aiPlan || null);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setSavedTrips([]);
    toast.info('Signed out.');
  }

  function handleDownload(trip) {
    const plan = trip?.aiPlan || generatedPlan;
    if (!plan) return;

    const printable = `<!doctype html><html><head><meta charset="utf-8" /><title>${plan.title}</title></head><body><h1>${plan.title}</h1><p>${plan.summary}</p>${plan.days.map((day) => `<h2>Day ${day.day}</h2><p>${day.plan.join(' | ')}</p>`).join('')}</body></html>`;
    const newWindow = window.open('', '_blank', 'width=800,height=900');
    newWindow.document.write(printable);
    newWindow.document.close();
    newWindow.print();
  }

  const filteredTrips = useMemo(() => savedTrips.filter((trip) => {
    const haystack = `${trip.destination} ${trip.tripType} ${trip.aiPlan?.title || ''}`.toLowerCase();
    return haystack.includes(searchTerm.toLowerCase());
  }), [savedTrips, searchTerm]);

  // Format plan lines to avoid repeated prefixes and provide varied labels
  function formatPlanLine(day, idx, text) {
    const labels = [
      ['Morning', 'AM', 'Start'],
      ['Afternoon', 'Midday', 'PM'],
      ['Evening', 'Night', 'Twilight'],
    ];
    const choices = labels[idx] || ['Plan'];
    const label = choices[(day + idx) % choices.length] || choices[0];
    const cleaned = (text || '').replace(/^(Morning:|Afternoon:|Evening:|AM:|PM:)\s*/i, '').trim();
    return `${label}: ${cleaned}`;
  }

  return (
    <div className={darkMode ? 'app-shell dark' : 'app-shell'}>
      <ToastContainer position="top-right" theme={darkMode ? 'dark' : 'light'} />

      <header className="hero-section">
        <div>
          <p className="eyebrow">AI Travel Planner</p>
          <h1>Plan your next journey with a smart itinerary.</h1>
          <p className="hero-copy">Create personalized travel day plans, track budgets, and save every idea in one dashboard.</p>
        </div>
        <div className="hero-actions">
          <button type="button" className="secondary-btn" onClick={() => setDarkMode((value) => !value)}>
            {darkMode ? '☀️ Light mode' : '🌙 Dark mode'}
          </button>
          {user ? (
            <button type="button" className="primary-btn" onClick={handleLogout}>Logout</button>
          ) : null}
        </div>
      </header>

      <main className="main-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Trip planner</p>
              <h2>{user ? 'Build your next adventure' : 'Sign in to plan your trip'}</h2>
            </div>
          </div>

          {!user ? (
            <form className="stack" onSubmit={handleAuthSubmit}>
              <div className="toggle-row">
                <button type="button" className={authMode === 'login' ? 'chip active' : 'chip'} onClick={() => setAuthMode('login')}>Login</button>
                <button type="button" className={authMode === 'register' ? 'chip active' : 'chip'} onClick={() => setAuthMode('register')}>Register</button>
              </div>
              {authMode === 'register' ? (
                <input className="input" placeholder="Your name" value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} />
              ) : null}
              <input className="input" type="email" placeholder="Email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} />
              <input className="input" type="password" placeholder="Password" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} />
              <button type="submit" className="primary-btn" disabled={loading}>{loading ? 'Working...' : authMode === 'login' ? 'Log in' : 'Create account'}</button>
            </form>
          ) : (
            <form className="stack" onSubmit={handleGenerateTrip}>
              <div className="grid-2">
                <label className="field">
                  <span>Destination</span>
                  <input className="input" value={tripForm.destination} onChange={(event) => setTripForm({ ...tripForm, destination: event.target.value })} placeholder="Paris, Tokyo, Bali..." required />
                </label>
                <label className="field">
                  <span>Budget</span>
                  <input className="input" type="number" value={tripForm.budget} onChange={(event) => setTripForm({ ...tripForm, budget: event.target.value })} placeholder="1500" required />
                </label>
              </div>
              <div className="grid-2">
                <label className="field">
                  <span>Start date</span>
                  <input className="input" type="date" value={tripForm.startDate} onChange={(event) => setTripForm({ ...tripForm, startDate: event.target.value })} required />
                </label>
                <label className="field">
                  <span>End date</span>
                  <input className="input" type="date" value={tripForm.endDate} onChange={(event) => setTripForm({ ...tripForm, endDate: event.target.value })} required />
                </label>
              </div>
              <div className="grid-2">
                <label className="field">
                  <span>Travelers</span>
                  <input className="input" type="number" value={tripForm.travelers} onChange={(event) => setTripForm({ ...tripForm, travelers: event.target.value })} required />
                </label>
                <label className="field">
                  <span>Trip type</span>
                  <select className="input" value={tripForm.tripType} onChange={(event) => setTripForm({ ...tripForm, tripType: event.target.value })}>
                    <option value="Solo">Solo</option>
                    <option value="Family">Family</option>
                    <option value="Friends">Friends</option>
                    <option value="Business">Business</option>
                  </select>
                </label>
              </div>
              <div className="grid-2">
                <label className="field">
                  <span>Interests</span>
                  <select className="input" value={tripForm.interests[0] || ''} onChange={(event) => setTripForm({ ...tripForm, interests: [event.target.value] })}>
                    <option value="Adventure">Adventure</option>
                    <option value="Nature">Nature</option>
                    <option value="Food">Food</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Historical">Historical</option>
                  </select>
                </label>
                <label className="field">
                  <span>Accommodation</span>
                  <select className="input" value={tripForm.accommodation} onChange={(event) => setTripForm({ ...tripForm, accommodation: event.target.value })}>
                    <option value="Hotel">Hotel</option>
                    <option value="Resort">Resort</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Hostel">Hostel</option>
                  </select>
                </label>
              </div>
              <div className="button-row">
                <button type="submit" className="primary-btn" disabled={loading}>{loading ? 'Generating...' : 'Generate itinerary'}</button>
                <button type="button" className="secondary-btn" onClick={handleSaveTrip} disabled={!generatedPlan || loading}>Save trip</button>
              </div>
            </form>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">AI output</p>
              <h2>Itinerary preview</h2>
            </div>
            {generatedPlan ? <button type="button" className="secondary-btn" onClick={() => handleDownload({ aiPlan: generatedPlan })}>Download</button> : null}
          </div>

          {generatedPlan ? (
            <div className="stack">
              <div className="card">
                <h3>{generatedPlan.title}</h3>
                <p>{generatedPlan.summary}</p>
              </div>
              {generatedPlan.days.map((day) => (
                <div key={day.day} className="card">
                  <h4>Day {day.day}</h4>
                  <p><strong>{day.title}</strong></p>
                  {day.description ? <p className="muted">{day.description}</p> : null}
                  <ul>
                    {day.plan.map((item, i) => <li key={`${day.day}-${i}`}>{formatPlanLine(day.day, i, item)}</li>)}
                  </ul>
                  <p><strong>Estimated cost:</strong> ${day.estimatedCost}</p>
                  {day.dailyBudget ? <p><strong>Daily budget:</strong> {day.dailyBudget}</p> : null}
                  {day.localTips?.length ? (
                    <ul>
                      {day.localTips.map((tip, j) => <li key={`${day.day}-tip-${j}`}>{tip}</li>)}
                    </ul>
                  ) : null}
                  {day.dailyAddresses ? (
                    <div className="address-block">
                      {day.dailyAddresses.morning ? <p><strong>Morning address:</strong> {day.dailyAddresses.morning}</p> : null}
                      {day.dailyAddresses.afternoon ? <p><strong>Afternoon address:</strong> {day.dailyAddresses.afternoon}</p> : null}
                      {day.dailyAddresses.evening ? <p><strong>Evening address:</strong> {day.dailyAddresses.evening}</p> : null}
                      {day.dailyAddresses.stay ? <p><strong>Stay address:</strong> {day.dailyAddresses.stay}</p> : null}
                      {day.dailyAddresses.transport ? <p><strong>Transport detail:</strong> {day.dailyAddresses.transport}</p> : null}
                    </div>
                  ) : null}
                </div>
              ))}
              {weatherForecast ? (
                <div className="card">
                  <h4>Weather forecast for {weatherForecast.city}</h4>
                  <ul>
                    {weatherForecast.forecast.map((item) => (
                      <li key={item.time}>{item.time}: {item.temp}°C, {item.description}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="card">
                <h4>Budget breakdown</h4>
                <p>Lodging: ${generatedPlan.budgetBreakdown.lodging}</p>
                <p>Food: ${generatedPlan.budgetBreakdown.food}</p>
                <p>Activities: ${generatedPlan.budgetBreakdown.activities}</p>
                <p>Transport: ${generatedPlan.budgetBreakdown.transport}</p>
                <p><strong>Total:</strong> ${generatedPlan.budgetBreakdown.total}</p>
              </div>
              {generatedPlan.recommendations ? (
                <div className="card">
                  <h4>Recommendations</h4>
                  {generatedPlan.recommendations.attractions?.length ? (
                    <div>
                      <p><strong>Attractions:</strong> {generatedPlan.recommendations.attractions.join(', ')}</p>
                      {generatedPlan.recommendations.attractionAddresses?.length ? (
                        <p><strong>Attraction addresses:</strong> {generatedPlan.recommendations.attractionAddresses.join('; ')}</p>
                      ) : null}
                    </div>
                  ) : null}
                  {generatedPlan.recommendations.restaurants?.length ? (
                    <div>
                      <p><strong>Restaurants:</strong> {generatedPlan.recommendations.restaurants.join(', ')}</p>
                      {generatedPlan.recommendations.restaurantAddresses?.length ? (
                        <p><strong>Restaurant addresses:</strong> {generatedPlan.recommendations.restaurantAddresses.join('; ')}</p>
                      ) : null}
                    </div>
                  ) : null}
                  {generatedPlan.recommendations.transport?.length ? (
                    <div>
                      <p><strong>Transport:</strong> {generatedPlan.recommendations.transport.join(', ')}</p>
                      {generatedPlan.recommendations.transportDetails?.length ? (
                        <p><strong>Transport details:</strong> {generatedPlan.recommendations.transportDetails.join('; ')}</p>
                      ) : null}
                    </div>
                  ) : null}
                  {generatedPlan.recommendations.stay?.length ? (
                    <div>
                      <p><strong>Stays:</strong> {generatedPlan.recommendations.stay.join(', ')}</p>
                      {generatedPlan.recommendations.stayAddresses?.length ? (
                        <p><strong>Stay addresses:</strong> {generatedPlan.recommendations.stayAddresses.join('; ')}</p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="empty-state">
              <p>Your generated itinerary will appear here once you submit the planner form.</p>
            </div>
          )}
        </section>
      </main>

      <section className="panel dashboard-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Saved trips</p>
            <h2>Your dashboard</h2>
          </div>
          <input className="input search-input" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search trips" />
        </div>

        {filteredTrips.length ? (
          <div className="trip-list">
            {filteredTrips.map((trip) => (
              <article key={trip._id || trip.id} className="trip-card">
                <div>
                  <h3>{trip.destination}</h3>
                  <p>{trip.tripType} • {trip.travelers || 1} traveler(s)</p>
                  <p>{trip.startDate?.slice(0, 10)} → {trip.endDate?.slice(0, 10)}</p>
                </div>
                <div className="trip-actions">
                  <button type="button" className="secondary-btn" onClick={() => handleEditTrip(trip)}>Edit</button>
                  <button type="button" className="secondary-btn" onClick={() => handleDownload(trip)}>Download</button>
                  <button type="button" className="secondary-btn danger" onClick={() => handleDeleteTrip(trip._id || trip.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No saved trips yet. Generate one and save it to your dashboard.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default App;