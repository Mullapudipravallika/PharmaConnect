import { useEffect, useState } from 'react';
import './App.css';

const API = 'http://localhost:8081/api';

const emptyMedicine = {
  name: '',
  description: '',
  price: '',
  quantity: '',
  expiryDate: '',
};

const currency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(value);

async function request(path, options = {}, token = '') {
  const headers = {};

  if (options.body) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  if (response.status === 204) return null;

  return response.json();
}

function App() {
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [session, setSession] = useState(null);
  const [page, setPage] = useState('catalog');
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState({});

  const [authMode, setAuthMode] = useState('login');
  const [showAuth, setShowAuth] = useState(false);
  const [auth, setAuth] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [medicineForm, setMedicineForm] = useState(emptyMedicine);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const customer = session?.role === 'CUSTOMER';
  const pharmacist = session?.role === 'PHARMACIST';

  useEffect(() => {
    request('/medicines')
      .then(setMedicines)
      .catch(() => setError('Unable to connect to the backend.'));
  }, []);

  async function perform(action) {
    setBusy(true);
    setMessage('');
    setError('');

    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function refreshMedicines() {
    setMedicines(await request('/medicines'));
  }

  async function refreshOrders(currentSession = session) {
    const path = currentSession.role === 'PHARMACIST'
      ? '/orders/all'
      : '/orders';

    setOrders(await request(path, {}, currentSession.token));
  }

  function handleAuth(e) {
    e.preventDefault();

    perform(async () => {
      if (authMode === 'register') {
        await request('/users/register', {
          method: 'POST',
          body: JSON.stringify(auth),
        });

        setAuthMode('login');
        setAuth({ ...auth, password: '' });
        setMessage('Registration successful. Please log in.');
        return;
      }

      const data = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: auth.email,
          password: auth.password,
        }),
      });

      if (!data.token) {
        throw new Error('Login did not return a token.');
      }

      setSession(data);
      setShowAuth(false);
      setAuth({ name: '', email: '', password: '' });

      setPage(data.role === 'PHARMACIST'
        ? 'inventory'
        : 'catalog');

      await refreshOrders(data);
      setMessage('Login successful.');
    });
  }

  function logout() {
    setSession(null);
    setOrders([]);
    setPage('catalog');
    setShowAuth(false);
    setMedicineForm(emptyMedicine);
    setEditingId(null);
    setError('');
    setMessage('Logged out successfully.');
  }

  function placeOrder(medicine) {
    perform(async () => {
      await request('/orders', {
        method: 'POST',
        body: JSON.stringify({
          medicineId: medicine.id,
          quantity: Number(quantities[medicine.id] || 1),
        }),
      }, session.token);

      await refreshMedicines();
      await refreshOrders();
      setMessage('Order placed successfully.');
      setPage('orders');
    });
  }

  function saveMedicine(e) {
    e.preventDefault();

    perform(async () => {
      await request(
        editingId ? `/medicines/${editingId}` : '/medicines',
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify({
            ...medicineForm,
            price: Number(medicineForm.price),
            quantity: Number(medicineForm.quantity),
          }),
        },
        session.token
      );

      setMedicineForm(emptyMedicine);
      setEditingId(null);
      await refreshMedicines();
      setMessage('Medicine saved successfully.');
    });
  }

  function editMedicine(medicine) {
    setEditingId(medicine.id);
    setMedicineForm({
      name: medicine.name,
      description: medicine.description || '',
      price: medicine.price,
      quantity: medicine.quantity,
      expiryDate: medicine.expiryDate || '',
    });
  }

  function deleteMedicine(id) {
    if (!window.confirm('Delete this medicine?')) return;

    perform(async () => {
      await request(`/medicines/${id}`, {
        method: 'DELETE',
      }, session.token);

      await refreshMedicines();
      setMessage('Medicine deleted.');
    });
  }

  function updateStatus(id, status) {
    perform(async () => {
      await request(`/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }, session.token);

      await refreshOrders();
      setMessage('Order status updated.');
    });
  }

  const filtered = medicines.filter((medicine) =>
    `${medicine.name} ${medicine.description || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="app">
      <header className="navbar">
        <button className="brand" onClick={() => setPage('catalog')}>
          <span className="brand-icon">+</span>
          PharmaConnect
        </button>

        <nav>
          <button onClick={() => setPage('catalog')}>
            Medicines
          </button>

          {customer && (
            <button onClick={() => {
              setPage('orders');
              perform(() => refreshOrders());
            }}>
              My Orders
            </button>
          )}

          {pharmacist && (
            <>
              <button onClick={() => setPage('inventory')}>
                Inventory
              </button>

              <button onClick={() => {
                setPage('manage');
                perform(() => refreshOrders());
              }}>
                Manage Orders
              </button>
            </>
          )}
        </nav>

        {session ? (
          <div className="account">
            <span>{session.role}</span>
            <button onClick={logout}>Logout</button>
          </div>
        ) : (
          <button onClick={() => setShowAuth(!showAuth)}>
            Login / Register
          </button>
        )}
      </header>

      <main>
        {message && <div className="notice success">{message}</div>}
        {error && <div className="notice error">{error}</div>}

        {showAuth && !session && (
          <section className="auth-panel">
            <h2>
              {authMode === 'login' ? 'Welcome back' : 'Create account'}
            </h2>

            <form onSubmit={handleAuth}>
              {authMode === 'register' && (
                <label>
                  Full name
                  <input
                    required
                    value={auth.name}
                    onChange={(e) =>
                      setAuth({ ...auth, name: e.target.value })}
                  />
                </label>
              )}

              <label>
                Email
                <input
                  type="email"
                  required
                  value={auth.email}
                  onChange={(e) =>
                    setAuth({ ...auth, email: e.target.value })}
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  required
                  minLength={authMode === 'register' ? 8 : 1}
                  value={auth.password}
                  onChange={(e) =>
                    setAuth({ ...auth, password: e.target.value })}
                />
              </label>

              <button disabled={busy} type="submit">
                {authMode === 'login' ? 'Login' : 'Register'}
              </button>
            </form>

            <button
              className="text-button"
              onClick={() => setAuthMode(
                authMode === 'login' ? 'register' : 'login'
              )}
            >
              {authMode === 'login'
                ? 'New customer? Register'
                : 'Already registered? Login'}
            </button>
          </section>
        )}

        {page === 'catalog' && (
          <>
            <section className="hero">
              <div>
                <h1>Pharmacy inventory, simplified.</h1>
                <p>
                  Browse the demo medicine catalogue, check availability
                  and manage your orders.
                </p>

                <input
                  className="search"
                  placeholder="Search medicines..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="hero-symbol" aria-hidden="true">+</div>
            </section>

            <section className="content">
              <h2>Medicine catalogue</h2>

              <div className="medicine-grid">
                {filtered.map((medicine) => {
                  const available = medicine.quantity > 0 &&
                    medicine.expiryDate &&
                    medicine.expiryDate > today;

                  return (
                    <article className="medicine-card" key={medicine.id}>
                      <div className="medicine-icon">✚</div>

                      <span className={`stock ${available ? 'in' : 'out'}`}>
                        {available ? 'In stock' : 'Unavailable'}
                      </span>

                      <h3>{medicine.name}</h3>
                      <p>{medicine.description}</p>
                      <p>Stock: {medicine.quantity}</p>
                      <p>Expiry: {medicine.expiryDate || 'Not specified'}</p>

                      <strong className="price">
                        {currency(medicine.price)}
                      </strong>

                      {customer && (
                        <div className="order-controls">
                          <input
                            type="number"
                            min="1"
                            max={medicine.quantity}
                            aria-label={`Quantity for ${medicine.name}`}
                            value={quantities[medicine.id] || 1}
                            onChange={(e) => setQuantities({
                              ...quantities,
                              [medicine.id]: e.target.value,
                            })}
                          />

                          <button
                            disabled={busy || !available}
                            onClick={() => placeOrder(medicine)}
                          >
                            Place order
                          </button>
                        </div>
                      )}

                      {!session && (
                        <button onClick={() => setShowAuth(true)}>
                          Login to order
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>

              {filtered.length === 0 && (
                <p>No matching medicines found.</p>
              )}
            </section>
          </>
        )}

        {page === 'inventory' && pharmacist && (
          <section className="content">
            <h2>Inventory management</h2>

            <form className="inventory-form" onSubmit={saveMedicine}>
              <h3>{editingId ? 'Edit medicine' : 'Add medicine'}</h3>

              {Object.entries(medicineForm).map(([field, value]) => (
                <label key={field}>
                  {field === 'expiryDate' ? 'Expiry date' : field}

                  <input
                    type={
                      field === 'expiryDate' ? 'date' :
                      field === 'price' || field === 'quantity'
                        ? 'number' : 'text'
                    }
                    min={
                      field === 'price' || field === 'quantity'
                        ? 0 : undefined
                    }
                    step={field === 'price' ? '0.01' : undefined}
                    required={field !== 'description'}
                    value={value}
                    onChange={(e) =>
                      setMedicineForm({
                        ...medicineForm,
                        [field]: e.target.value,
                      })}
                  />
                </label>
              ))}

              <button disabled={busy} type="submit">
                {editingId ? 'Save changes' : 'Add medicine'}
              </button>

              {editingId && (
                <button type="button" onClick={() => {
                  setEditingId(null);
                  setMedicineForm(emptyMedicine);
                }}>
                  Cancel edit
                </button>
              )}
            </form>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Expiry</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {medicines.map((medicine) => (
                    <tr key={medicine.id}>
                      <td>{medicine.name}</td>
                      <td>{currency(medicine.price)}</td>
                      <td>{medicine.quantity}</td>
                      <td>{medicine.expiryDate}</td>
                      <td>
                        <div className="actions">
                          <button onClick={() => editMedicine(medicine)}>
                            Edit
                          </button>

                          <button
                            className="danger"
                            disabled={busy}
                            onClick={() => deleteMedicine(medicine.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {((page === 'orders' && customer) ||
          (page === 'manage' && pharmacist)) && (
          <section className="content">
            <h2>{pharmacist ? 'Manage Orders' : 'My Orders'}</h2>

            {orders.length === 0 && <p>No orders found.</p>}

            <div className="medicine-grid">
              {orders.map((order) => (
                <article className="medicine-card" key={order.id}>
                  <span className="stock">Order #{order.id}</span>

                  <h3>{order.medicineName}</h3>

                  {pharmacist && <p>Customer: {order.customerName}</p>}

                  <p>Quantity: {order.quantity}</p>

                  <strong className="price">
                    {currency(order.totalPrice)}
                  </strong>

                  <p>Status: <strong>{order.status}</strong></p>

                  {pharmacist && order.status === 'Pending' && (
                    <button
                      disabled={busy}
                      onClick={() => updateStatus(order.id, 'Confirmed')}
                    >
                      Confirm order
                    </button>
                  )}

                  {pharmacist && order.status === 'Confirmed' && (
                    <button
                      disabled={busy}
                      onClick={() => updateStatus(order.id, 'Completed')}
                    >
                      Complete order
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer>
        PharmaConnect · Portfolio demonstration only.
        Not a real pharmacy or medical advice service.
      </footer>
    </div>
  );
}

export default App; 