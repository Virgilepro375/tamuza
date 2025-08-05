
import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { usePlatformSettingsDisplay } from '@/hooks/usePlatformSettingsDisplay';

const Footer = () => {
  const { t } = useLanguage();
  const { siteName, supportPhone, isLoading } = usePlatformSettingsDisplay();

  if (isLoading) {
    return (
      <footer className="bg-gray-900 text-white py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-700 rounded w-32 mb-4"></div>
            <div className="h-4 bg-gray-700 rounded w-64 mb-4"></div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-gray-900 text-white py-12 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo et description */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-xl font-bold text-delivery-orange mb-4">{siteName}</h3>
            <p className="text-gray-300 mb-4">
              {t('footer.description')}
            </p>
            <div className="flex space-x-4">
              <span className="text-gray-300">📱 {supportPhone}</span>
            </div>
          </div>

          {/* Liens rapides */}
          <div>
            <h4 className="font-semibold mb-4">{t('footer.quickLinks')}</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/restaurants" className="text-gray-300 hover:text-delivery-orange transition-colors">
                  {t('footer.restaurants')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-gray-300 hover:text-delivery-orange transition-colors">
                  {t('footer.login')}
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-gray-300 hover:text-delivery-orange transition-colors">
                  {t('footer.register')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Informations */}
          <div>
            <h4 className="font-semibold mb-4">{t('footer.information')}</h4>
            <ul className="space-y-2">
              <li>
                <span className="text-gray-300">{t('footer.about')}</span>
              </li>
              <li>
                <span className="text-gray-300">{t('footer.contact')}</span>
              </li>
              <li>
                <span className="text-gray-300">{t('footer.terms')}</span>
              </li>
              <li>
                <span className="text-gray-300">{t('footer.privacy')}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-300">
            {t('footer.rights')}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
