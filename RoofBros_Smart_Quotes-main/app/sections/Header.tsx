import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from '@remix-run/react';
import { Button } from '~/components/Button';
import { Image } from '~/components/Image';

export default function Header() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const scrollThreshold = 10; // Minimum scroll distance to trigger animation

  // Add scroll event listener to detect when the user scrolls
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Update scrolled state for background styling
      setScrolled(currentScrollY > 10);

      // Determine scroll direction and animate header
      if (Math.abs(currentScrollY - lastScrollY.current) > scrollThreshold) {
        if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
          // Scrolling down - hide header
          setIsVisible(false);
        } else if (currentScrollY < lastScrollY.current) {
          // Scrolling up - show header
          setIsVisible(true);
        }
        lastScrollY.current = currentScrollY;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 py-4 px-4 sm:px-6 lg:px-8 transition-all duration-300 ease-in-out ${
        scrolled ? 'bg-white/70 backdrop-blur-md backdrop-saturate-150' : 'bg-white shadow-sm'
      } ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}
    >
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="https://www.roofbros.com.au" className="hover:opacity-80 transition-opacity duration-200">
          <Image src="/images/roofbros-logo.png" alt="Home Button" />
        </Link>
        <div className="flex items-center gap-4">
          <Button 
            variant="text" 
            className="text-sm sm:text-base"
            onClick={() => navigate('/')}
          >
            Get Another Quote
          </Button>
          <div className="h-4 w-px bg-gray-300" />
          <Button variant="text" className="text-sm sm:text-base">Get In Touch</Button>
        </div>
      </div>
    </header>
  );
}
