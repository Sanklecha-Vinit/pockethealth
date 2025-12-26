/* PocketHealth - Full app.js
   - Full-screen login + register
   - Token-based auth with PHP backend
   - Bottom navigation: Dashboard, Meals, Activities, Water, Sleep, Mood
   - Uses existing CSS classes from style.css (header, card, bottom-nav, etc.)
*/

const { useState, useEffect, useRef } = React;

/* ---------- Config, Helpers & Remote API ---------- */

const API =
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost/pockethealth/api'
    : 'http://your-domain.com/pockethealth/api'; // change this when hosting

function getToken() {
  return localStorage.getItem('ph_token') || '';
}

function setToken(token) {
  localStorage.setItem('ph_token', token);
}

function clearToken() {
  localStorage.removeItem('ph_token');
}

/** Today as YYYY-MM-DD (matches backend date format) */
function todayDate() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/** Authenticated fetch helper */
async function authFetch(path, opts = {}) {
  const token = getToken();
  const headers = { ...(opts.headers || {}) };

  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }
  if (opts.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(API + path, { ...opts, headers });

  let body = null;
  try {
    body = await res.json();
  } catch (e) {
    // ignore JSON parse error – body stays null
  }

  // If token invalid / expired, force logout
  if (res.status === 401) {
    clearToken();
    window.location.reload();
  }

  return { ok: res.ok, status: res.status, body, raw: res };
}

/** POST helper */
async function createRemote(path, payload) {
  return authFetch(path, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

/* ---------- Remote API Wrapper ---------- */

const RemoteAPI = {
  // Meals
  getMeals: () => authFetch('/meals.php'),
  addMeal: (p) => createRemote('/meals.php', p),

  // Activities
  getActivities: () => authFetch('/activities.php'),
  addActivity: (p) => createRemote('/activities.php', p),

  // Water
  getWater: () => authFetch('/water.php'),
  addWater: (p) => createRemote('/water.php', p),

  // Sleep
  getSleep: () => authFetch('/sleep.php'),
  addSleep: (p) => createRemote('/sleep.php', p),

  // Mood
  getMood: () => authFetch('/mood.php'),
  addMood: (p) => createRemote('/mood.php', p),

  // Auth
  login: (body) =>
    fetch(API + '/auth_login.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(async (r) => ({ ok: r.ok, status: r.status, body: await r.json() })),

  register: (body) =>
    fetch(API + '/auth_register.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(async (r) => ({ ok: r.ok, status: r.status, body: await r.json() }))
};

/* ---------- Auth Screen (Login + Register) ---------- */

function AuthScreen({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await RemoteAPI.login({ email, password });
        if (!res.ok) {
          setError(res.body && res.body.message ? res.body.message : 'Login failed');
        } else {
          const token = res.body && res.body.token;
          if (token) {
            setToken(token);
            onAuthSuccess(token);
          } else {
            setError('No token received from server');
          }
        }
      } else {
        const res = await RemoteAPI.register({ email, password });
        if (!res.ok) {
          setError(res.body && res.body.message ? res.body.message : 'Registration failed');
        } else {
          setMessage(
            (res.body && res.body.message) ||
              'Registered successfully. You can now sign in.'
          );
          setMode('login');
        }
      }
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1 className="app-title">PocketHealth</h1>
        <p className="auth-subtitle">
          {mode === 'login'
            ? 'Log in to your health dashboard'
            : 'Create a new PocketHealth account'}
        </p>

        {error && <div className="auth-error">{error}</div>}
        {message && <div className="auth-message">{message}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <label>Email</label>
          <input
            type="email"
            value={email}
            placeholder="you@example.com"
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label>Password</label>
          <input
            type="password"
            value={password}
            placeholder="••••••••"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
              ? 'Sign in'
              : 'Sign up'}
          </button>
        </form>

        <div className="auth-toggle">
          {mode === 'login' ? (
            <span>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setMessage('');
                }}
              >
                Sign up
              </button>
            </span>
          ) : (
            <span>
              Already registered?{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setMessage('');
                }}
              >
                Log in
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- UI Building Blocks ---------- */

function Header({ onLogout }) {
  return (
    <header className="header">
      <div className="brand">PocketHealth</div>
      <div className="top-actions">
        <button className="btn small" onClick={onLogout}>
          <i className="fa-solid fa-right-from-bracket" style={{ marginRight: 6 }} />
          Logout
        </button>
      </div>
    </header>
  );
}

function Card({ title, subtitle, children, right }) {
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          {title && <div style={{ fontWeight: 600 }}>{title}</div>}
          {subtitle && <div className="small">{subtitle}</div>}
        </div>
        {right && <div>{right}</div>}
      </div>
      {children && <div style={{ marginTop: 10 }}>{children}</div>}
    </div>
  );
}

/* ---------- Dashboard (simple summary) ---------- */

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [mealsRes, actRes, waterRes, sleepRes, moodRes] = await Promise.all([
          RemoteAPI.getMeals(),
          RemoteAPI.getActivities(),
          RemoteAPI.getWater(),
          RemoteAPI.getSleep(),
          RemoteAPI.getMood()
        ]);

        if (cancelled) return;

        const meals = mealsRes.ok ? mealsRes.body || [] : [];
        const activities = actRes.ok ? actRes.body || [] : [];
        const water = waterRes.ok ? waterRes.body || [] : [];
        const sleep = sleepRes.ok ? sleepRes.body || [] : [];
        const mood = moodRes.ok ? moodRes.body || [] : [];

        const totalIntake = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
        const totalBurned = activities.reduce(
          (sum, a) => sum + (a.caloriesBurned || a.calories_burned || 0),
          0
        );
        const waterToday = water
          .filter((w) => w.date === todayDate())
          .reduce((sum, w) => sum + (w.amount || w.amount_ml || 0), 0);
        const sleepLast = sleep.length ? sleep[0].duration || sleep[0].hours || 0 : 0;
        const lastMood = mood.length ? mood[0].mood || 0 : null;

        setSummary({
          totalIntake,
          totalBurned,
          waterToday,
          sleepLast,
          lastMood
        });
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <Card
        title="Welcome back!"
        subtitle="Here is a quick glance at your health today."
      >
        {loading && <div className="small">Loading summary...</div>}
        {!loading && summary && (
          <div className="meal-grid">
            <div className="meal-card">
              <div className="small">Calories eaten (total)</div>
              <div style={{ fontSize: 20, fontWeight: 600 }}>{summary.totalIntake}</div>
            </div>
            <div className="meal-card">
              <div className="small">Calories burned (total)</div>
              <div style={{ fontSize: 20, fontWeight: 600 }}>{summary.totalBurned}</div>
            </div>
            <div className="meal-card">
              <div className="small">Water today (ml)</div>
              <div style={{ fontSize: 20, fontWeight: 600 }}>{summary.waterToday}</div>
            </div>
            <div className="meal-card">
              <div className="small">Last sleep (hours)</div>
              <div style={{ fontSize: 20, fontWeight: 600 }}>{summary.sleepLast}</div>
            </div>
            <div className="meal-card">
              <div className="small">Last mood (1–5)</div>
              <div style={{ fontSize: 20, fontWeight: 600 }}>
                {summary.lastMood != null ? summary.lastMood : '—'}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------- Meals Screen ---------- */

function MealsScreen() {
  const [meals, setMeals] = useState([]);
  const [mealType, setMealType] = useState('Breakfast');
  const [calories, setCalories] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadMeals() {
    setLoading(true);
    try {
      const res = await RemoteAPI.getMeals();
      if (res.ok) {
        setMeals(res.body || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMeals();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!calories) return;
    const payload = {
      date: todayDate(),
      mealType,
      calories: Number(calories)
    };

    const res = await RemoteAPI.addMeal(payload);
    if (res.ok) {
      setCalories('');
      loadMeals();
    } else {
      alert((res.body && res.body.message) || 'Failed to add meal');
    }
  }

  return (
    <div>
      <Card title="Log a meal" subtitle="Track what you eat and calories consumed">
        <form className="form-row" onSubmit={handleAdd}>
          <select value={mealType} onChange={(e) => setMealType(e.target.value)}>
            <option>Breakfast</option>
            <option>Lunch</option>
            <option>Snack</option>
            <option>Dinner</option>
          </select>
          <input
            type="number"
            placeholder="Calories"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
          />
          <button className="btn" type="submit">
            Add
          </button>
        </form>
      </Card>

      <Card title="Meals" subtitle="Recent entries">
        {loading && <div className="small">Loading...</div>}
        {!loading && meals.length === 0 && (
          <div className="empty small">No meals logged yet.</div>
        )}
        {!loading && meals.length > 0 && (
          <div className="meal-grid">
            {meals.map((m) => (
              <div key={m.id} className="meal-card">
                <div className="small">{m.date}</div>
                <div style={{ fontWeight: 600 }}>{m.mealType || m.meal_type}</div>
                <div className="small">{m.calories} kcal</div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------- Activities Screen ---------- */

function ActivitiesScreen() {
  const [activities, setActivities] = useState([]);
  const [exercise, setExercise] = useState('Walk');
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadActivities() {
    setLoading(true);
    try {
      const res = await RemoteAPI.getActivities();
      if (res.ok) {
        setActivities(res.body || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadActivities();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!duration) return;

    // simple estimate: 5 kcal / min
    const caloriesBurned = Math.round(Number(duration) * 5);
    const payload = {
      date: todayDate(),
      exercise,
      duration: Number(duration),
      caloriesBurned
    };

    const res = await RemoteAPI.addActivity(payload);
    if (res.ok) {
      setDuration('');
      loadActivities();
    } else {
      alert((res.body && res.body.message) || 'Failed to add activity');
    }
  }

  return (
    <div>
      <Card title="Log an activity" subtitle="Track your workouts and calories burned">
        <form className="form-row" onSubmit={handleAdd}>
          <select value={exercise} onChange={(e) => setExercise(e.target.value)}>
            <option>Walk</option>
            <option>Run</option>
            <option>Cycle</option>
            <option>Gym</option>
            <option>Yoga</option>
          </select>
          <input
            type="number"
            placeholder="Minutes"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
          <button className="btn" type="submit">
            Add
          </button>
        </form>
      </Card>

      <Card title="Activities" subtitle="Recent entries">
        {loading && <div className="small">Loading...</div>}
        {!loading && activities.length === 0 && (
          <div className="empty small">No activities logged yet.</div>
        )}
        {!loading && activities.length > 0 && (
          <div className="meal-grid">
            {activities.map((a) => (
              <div key={a.id} className="meal-card">
                <div className="small">{a.date}</div>
                <div style={{ fontWeight: 600 }}>{a.exercise}</div>
                <div className="small">
                  {a.duration || a.duration_minutes} min ·{' '}
                  {a.caloriesBurned || a.calories_burned} kcal
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------- Water Screen ---------- */

function WaterScreen() {
  const [logs, setLogs] = useState([]);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadWater() {
    setLoading(true);
    try {
      const res = await RemoteAPI.getWater();
      if (res.ok) {
        setLogs(res.body || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWater();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!amount) return;
    const payload = {
      date: todayDate(),
      amount: Number(amount),
      goal: 2000
    };

    const res = await RemoteAPI.addWater(payload);
    if (res.ok) {
      setAmount('');
      loadWater();
    } else {
      alert((res.body && res.body.message) || 'Failed to add water log');
    }
  }

  return (
    <div>
      <Card title="Log water" subtitle="Stay hydrated throughout the day">
        <form className="form-row" onSubmit={handleAdd}>
          <input
            type="number"
            placeholder="Amount (ml)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button className="btn" type="submit">
            Add
          </button>
        </form>
      </Card>

      <Card title="Water logs" subtitle="Recent entries">
        {loading && <div className="small">Loading...</div>}
        {!loading && logs.length === 0 && (
          <div className="empty small">No water logs yet.</div>
        )}
        {!loading && logs.length > 0 && (
          <div className="meal-grid">
            {logs.map((w) => (
              <div key={w.id} className="meal-card">
                <div className="small">{w.date}</div>
                <div style={{ fontWeight: 600 }}>{w.amount || w.amount_ml} ml</div>
                <div className="small">Goal: {w.goal || w.goal_ml} ml</div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------- Sleep Screen ---------- */

function SleepScreen() {
  const [logs, setLogs] = useState([]);
  const [hours, setHours] = useState('');
  const [quality, setQuality] = useState('3');
  const [loading, setLoading] = useState(false);

  async function loadSleep() {
    setLoading(true);
    try {
      const res = await RemoteAPI.getSleep();
      if (res.ok) {
        setLogs(res.body || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSleep();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!hours) return;
    const payload = {
      date: todayDate(),
      duration: Number(hours),
      quality: Number(quality)
    };

    const res = await RemoteAPI.addSleep(payload);
    if (res.ok) {
      setHours('');
      setQuality('3');
      loadSleep();
    } else {
      alert((res.body && res.body.message) || 'Failed to add sleep log');
    }
  }

  return (
    <div>
      <Card title="Log sleep" subtitle="Track your sleep duration and quality">
        <form className="form-row" onSubmit={handleAdd}>
          <input
            type="number"
            placeholder="Hours"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
          />
          <select value={quality} onChange={(e) => setQuality(e.target.value)}>
            <option value="1">1 - Very poor</option>
            <option value="2">2 - Poor</option>
            <option value="3">3 - Okay</option>
            <option value="4">4 - Good</option>
            <option value="5">5 - Excellent</option>
          </select>
          <button className="btn" type="submit">
            Add
          </button>
        </form>
      </Card>

      <Card title="Sleep logs" subtitle="Recent entries">
        {loading && <div className="small">Loading...</div>}
        {!loading && logs.length === 0 && (
          <div className="empty small">No sleep logs yet.</div>
        )}
        {!loading && logs.length > 0 && (
          <div className="meal-grid">
            {logs.map((s) => (
              <div key={s.id} className="meal-card">
                <div className="small">{s.date}</div>
                <div style={{ fontWeight: 600 }}>
                  {s.duration || s.hours} hours · quality {s.quality}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------- Mood Screen ---------- */

function MoodScreen() {
  const [logs, setLogs] = useState([]);
  const [mood, setMood] = useState('3');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadMood() {
    setLoading(true);
    try {
      const res = await RemoteAPI.getMood();
      if (res.ok) {
        setLogs(res.body || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMood();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    const payload = {
      date: todayDate(),
      mood: Number(mood),
      notes
    };

    const res = await RemoteAPI.addMood(payload);
    if (res.ok) {
      setNotes('');
      setMood('3');
      loadMood();
    } else {
      alert((res.body && res.body.message) || 'Failed to add mood log');
    }
  }

  function moodEmoji(val) {
    const n = Number(val);
    if (n <= 1) return '😣';
    if (n === 2) return '😕';
    if (n === 3) return '😐';
    if (n === 4) return '🙂';
    if (n >= 5) return '😁';
    return '😐';
  }

  return (
    <div>
      <Card title="Log mood" subtitle="Track how you feel">
        <form className="form-row" onSubmit={handleAdd}>
          <select value={mood} onChange={(e) => setMood(e.target.value)}>
            <option value="1">1 - Very low</option>
            <option value="2">2 - Low</option>
            <option value="3">3 - Neutral</option>
            <option value="4">4 - Good</option>
            <option value="5">5 - Great</option>
          </select>
          <input
            type="text"
            placeholder="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <button className="btn" type="submit">
            Add
          </button>
        </form>
      </Card>

      <Card title="Mood history" subtitle="Recent entries">
        {loading && <div className="small">Loading...</div>}
        {!loading && logs.length === 0 && (
          <div className="empty small">No mood logs yet.</div>
        )}
        {!loading && logs.length > 0 && (
          <div className="meal-grid">
            {logs.map((m) => (
              <div key={m.id} className="meal-card">
                <div className="small">{m.date}</div>
                <div style={{ fontSize: 22 }}>
                  {moodEmoji(m.mood)}{' '}
                  <span className="small">({m.mood}/5)</span>
                </div>
                {m.notes && <div className="small">{m.notes}</div>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------- Bottom Navigation ---------- */

function BottomNav({ current, setCurrent }) {
  const items = [
    { id: 'dashboard', label: 'Home', icon: 'fa-house' },
    { id: 'meals', label: 'Meals', icon: 'fa-bowl-food' },
    { id: 'activities', label: 'Activity', icon: 'fa-person-running' },
    { id: 'water', label: 'Water', icon: 'fa-droplet' },
    { id: 'sleep', label: 'Sleep', icon: 'fa-moon' },
    { id: 'mood', label: 'Mood', icon: 'fa-face-smile' }
  ];

  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <button
          key={item.id}
          className={'nav-item' + (current === item.id ? ' active' : '')}
          onClick={() => setCurrent(item.id)}
        >
          <i className={`fa-solid ${item.icon} nav-icon`} />
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

/* ---------- Main App After Login ---------- */

function MainApp({ onLogout }) {
  const [current, setCurrent] = useState('dashboard');

  return (
    <div className="app">
      <Header onLogout={onLogout} />

      {current === 'dashboard' && <Dashboard />}
      {current === 'meals' && <MealsScreen />}
      {current === 'activities' && <ActivitiesScreen />}
      {current === 'water' && <WaterScreen />}
      {current === 'sleep' && <SleepScreen />}
      {current === 'mood' && <MoodScreen />}

      <BottomNav current={current} setCurrent={setCurrent} />
    </div>
  );
}

/* ---------- Root: decides Login vs App ---------- */

function AppRoot() {
  const [token, setTokenState] = useState(getToken());

  function handleAuthSuccess(newToken) {
    setTokenState(newToken);
  }

  function handleLogout() {
    clearToken();
    setTokenState('');
  }

  if (!token) {
    // Not logged in → show Auth screen
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  // Logged in → show main app
  return <MainApp onLogout={handleLogout} />;
}

/* ---------- Mount React ---------- */

ReactDOM.createRoot(document.getElementById('root')).render(<AppRoot />);
