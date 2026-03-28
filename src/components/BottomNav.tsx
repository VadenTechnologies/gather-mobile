/**
 * Bottom Navigation Component
 * Floating glass card with scroll-aware visibility
 */

import { Box, HStack, VStack, Text } from '@chakra-ui/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Users, MessageCircle, Heart, User } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { path: '/feed', label: 'Home', icon: <Home size={24} strokeWidth={1.5} /> },
  { path: '/groups', label: 'Groups', icon: <Users size={24} strokeWidth={1.5} /> },
  { path: '/messages', label: 'Messages', icon: <MessageCircle size={24} strokeWidth={1.5} /> },
  { path: '/giving', label: 'Giving', icon: <Heart size={24} strokeWidth={1.5} /> },
  { path: '/profile', label: 'Profile', icon: <User size={24} strokeWidth={1.5} /> },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  const handleScroll = useCallback(() => {
    const currentScrollY = window.scrollY;

    // Show nav when scrolling up or at top, hide when scrolling down
    if (currentScrollY < lastScrollY.current || currentScrollY < 50) {
      setIsVisible(true);
    } else if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
      setIsVisible(false);
    }

    lastScrollY.current = currentScrollY;
    ticking.current = false;
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(handleScroll);
        ticking.current = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [handleScroll]);

  // Show nav on click/touch anywhere on the nav
  const handleNavClick = () => {
    setIsVisible(true);
  };

  return (
    <Box
      position="fixed"
      bottom="calc(var(--safe-area-bottom) + 12px)"
      left={4}
      right={4}
      zIndex={100}
      transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
      opacity={isVisible ? 1 : 0.6}
      transform={isVisible ? 'translateY(0)' : 'translateY(8px)'}
      onClick={handleNavClick}
    >
      {/* Glow behind card */}
      <Box
        position="absolute"
        inset="-6px"
        borderRadius="3xl"
        background="var(--glass-accent-glow)"
        filter="blur(16px)"
        opacity={isVisible ? 0.8 : 0.3}
        transition="opacity 0.3s ease"
        pointerEvents="none"
      />

      {/* Floating glass container */}
      <Box
        position="relative"
        bg={isVisible
          ? 'linear-gradient(135deg, rgba(18, 16, 26, 0.92) 0%, rgba(12, 10, 15, 0.95) 100%)'
          : 'linear-gradient(135deg, rgba(18, 16, 26, 0.75) 0%, rgba(12, 10, 15, 0.8) 100%)'
        }
        backdropFilter="blur(24px)"
        css={{ WebkitBackdropFilter: 'blur(24px)' }}
        borderRadius="2xl"
        border="1px solid"
        borderColor={isVisible ? 'var(--glass-accent-border)' : 'rgba(255, 255, 255, 0.05)'}
        boxShadow="0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)"
        overflow="hidden"
        transition="all 0.3s ease"
      >
        {/* Top glow line */}
        <Box
          position="absolute"
          top={0}
          left="10%"
          right="10%"
          height="1px"
          background="linear-gradient(90deg, transparent 0%, var(--church-primary) 50%, transparent 100%)"
          opacity={isVisible ? 0.5 : 0.2}
          transition="opacity 0.3s ease"
        />

        <HStack justify="space-around" py={3} px={3}>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;

            return (
              <Box
                key={item.path}
                as="button"
                flex={1}
                py={2}
                position="relative"
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  setIsVisible(true);
                  navigate(item.path);
                }}
                transition="all 0.2s ease"
                _active={{ transform: 'scale(0.92)' }}
              >
                {/* Active indicator glow */}
                {isActive && (
                  <Box
                    position="absolute"
                    top="50%"
                    left="50%"
                    transform="translate(-50%, -50%)"
                    width="48px"
                    height="48px"
                    background="radial-gradient(circle, var(--church-primary) 0%, transparent 70%)"
                    opacity={0.2}
                    filter="blur(10px)"
                    pointerEvents="none"
                  />
                )}

                <VStack gap={1.5} position="relative">
                  <Box
                    color={isActive ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.45)'}
                    transition="all 0.2s ease"
                    transform={isActive ? 'scale(1.1)' : 'scale(1)'}
                  >
                    {item.icon}
                  </Box>
                  <Text
                    fontSize="11px"
                    fontWeight={isActive ? '600' : '500'}
                    color={isActive ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.4)'}
                    transition="all 0.2s ease"
                    letterSpacing="0.02em"
                  >
                    {item.label}
                  </Text>
                </VStack>
              </Box>
            );
          })}
        </HStack>
      </Box>
    </Box>
  );
}

