import { useEffect } from 'react';
import Home from './pages/Home';

export default function App() {
  useEffect(() => {
    // If loaded on /about, redirect to hash section
    const path = window.location.pathname.toLowerCase();
    if (path === '/about' || path === '/about/') {
      window.history.replaceState(null, '', '/#about');
    }
  }, []);

  return <Home />;
}
