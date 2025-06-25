
import React from 'react';
import { useTranslations } from 'next-intl';

const Footer = () => {
  // const currentYear = new Date().getFullYear();
  const t = useTranslations('Footer');
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="max-w-7xl mx-auto py-6 px-6 text-center text-xs">
        {/* <p>&copy; {currentYear} WuZhen Institute.</p> */}
        <p>{t('PoweredBy')}</p>
      </div>
    </footer>
  );
};

export default Footer;
