
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import InvoiceAnalyzer from './components/InvoiceAnalyzer';
import ImageGenerator from './components/ImageGenerator';
import TaxChat from './components/TaxChat';
import { Tab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.InvoiceAnalyzer);

  const handleTabChange = useCallback((tab: Tab) => {
    setActiveTab(tab);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.InvoiceAnalyzer:
        return <InvoiceAnalyzer />;
      case Tab.ImageGenerator:
        return <ImageGenerator />;
      case Tab.TaxChat:
        return <TaxChat />;
      default:
        return <InvoiceAnalyzer />;
    }
  };

  return (
    <div className="min-h-screen font-sans text-gray-800 dark:text-gray-200">
      <Header activeTab={activeTab} onTabChange={handleTabChange} />
      <main className="p-4 sm:p-6 md:p-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
