import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { HomePage } from './pages/HomePage';
import { HostPage } from './pages/HostPage';
import { PlayPage } from './pages/PlayPage';

function getRoute() {
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  return {
    path,
    pin: params.get('pin') ?? '',
  };
}

export function App() {
  const [route, setRoute] = useState(getRoute);

  useEffect(() => {
    const onPop = () => setRoute(getRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (to: string) => {
    window.history.pushState({}, '', to);
    setRoute(getRoute());
  };

  return (
    <MotionConfig reducedMotion="user">
      {route.path.startsWith('/host') ? (
        <HostPage onBackHome={() => navigate('/')} />
      ) : route.path.startsWith('/play') ? (
        <PlayPage initialPin={route.pin} onBackHome={() => navigate('/')} />
      ) : (
        <HomePage
          onGoHost={() => navigate('/host')}
          onGoPlay={(pin?: string) =>
            navigate(pin ? `/play?pin=${encodeURIComponent(pin)}` : '/play')
          }
        />
      )}
    </MotionConfig>
  );
}

export default App;
