
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ShoppingCart, User, LogOut, Settings } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { useUser } from '@/hooks/useUser';
import { useLanguage } from '@/hooks/useLanguage';
import { usePlatformSettingsDisplay } from '@/hooks/usePlatformSettingsDisplay';

export function Navbar() {
  const { cartItems } = useCart();
  const { user, signOut } = useAuth();
  const { displayName, profile } = useUser();
  const { t } = useLanguage();
  const { siteName, isLoading } = usePlatformSettingsDisplay();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-primary">
              {isLoading ? (
                <div className="animate-pulse bg-muted h-6 w-20 rounded"></div>
              ) : (
                siteName
              )}
            </Link>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            {user ? (
              <>
                {/* Cart - Always visible */}
                <Link to="/cart">
                  <Button variant="outline" size="sm" className="relative">
                    <ShoppingCart className="h-4 w-4" />
                    {itemCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {itemCount}
                      </span>
                    )}
                  </Button>
                </Link>

                {/* Profile - Hide text on mobile */}
                <Link to="/profile">
                  <Button variant="outline" size="sm">
                    <User className="h-4 w-4" />
                    <span className="hidden sm:ml-2 sm:inline">
                      {displayName || profile?.username || 'Profil'}
                    </span>
                  </Button>
                </Link>

                {/* Dashboard buttons - Hide text on mobile, show icon only */}
                {profile?.user_type === 'restaurant' && (
                  <Link to="/restaurant-dashboard">
                    <Button variant="outline" size="sm" title={t('restaurant.dashboard')}>
                      <Settings className="h-4 w-4" />
                      <span className="hidden md:ml-2 md:inline">Panel</span>
                    </Button>
                  </Link>
                )}

                {profile?.user_type === 'admin' && (
                  <Link to="/admin">
                    <Button variant="outline" size="sm" title="Panel Admin">
                      <Settings className="h-4 w-4" />
                      <span className="hidden md:ml-2 md:inline">Admin</span>
                    </Button>
                  </Link>
                )}

                {/* Logout - Show icon only on mobile */}
                <Button variant="outline" size="sm" onClick={handleLogout} title={t('auth.logout')}>
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:ml-2 sm:inline">{t('auth.logout')}</span>
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" size="sm">
                    {t('auth.login')}
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    {t('auth.register')}
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
