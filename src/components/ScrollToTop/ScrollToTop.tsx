import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Scrolls to the top whenever the page (path) changes, so a new page never opens
// halfway down just because the previous page was scrolled.
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
