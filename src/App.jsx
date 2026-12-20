import { useEffect } from 'react';
import Home from './pages/Home';

export default function App() {
  useEffect(() => {
    // If loaded on /about or /skills, redirect to hash section
    const path = window.location.pathname.toLowerCase();
    if (path === '/about' || path === '/about/') {
      window.history.replaceState(null, '', '/#about');
    } else if (path === '/skills' || path === '/skills/') {
      window.history.replaceState(null, '', '/#skills');
    } else if (path === '/projects' || path === '/projects/') {
      window.history.replaceState(null, '', '/#projects');
    } else if (path === '/contact' || path === '/contact/') {
      window.history.replaceState(null, '', '/#contact');
    }
  }, []);

  return <Home />;
}
