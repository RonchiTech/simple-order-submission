import { OrderForm } from './components/OrderForm';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>🛒 Order Submission</h1>
        <p className="app-subtitle">Place your order below</p>
      </header>
      <main>
        <OrderForm />
      </main>
    </div>
  );
}

export default App;
