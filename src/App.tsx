import React, { useEffect, useState } from 'react';
import { CustomerFlow } from './pages/CustomerFlow';
import { AdminPage } from './pages/AdminPage';
import { SharedCardsPage } from './pages/SharedCardsPage';
import { GalleryPage } from './pages/GalleryPage';

export function App() {
  const [path, setPath] = useState<string>(() => window.location.pathname);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (nextPath: string) => {
    window.history.pushState({}, '', nextPath);
    setPath(nextPath);
  };

  if (path.startsWith('/admin')) {
    return <AdminPage onGoHome={() => navigate('/')} />;
  }

  if (path.startsWith('/gallery')) {
    return <GalleryPage onGoHome={() => navigate('/')} />;
  }

  if (path.startsWith('/shared/')) {
    const shareId = path.replace('/shared/', '').split('/')[0];
    return <SharedCardsPage shareId={shareId} onGoHome={() => navigate('/')} />;
  }

  return <CustomerFlow onGoAdmin={() => navigate('/admin')} />;
}

export default App;
