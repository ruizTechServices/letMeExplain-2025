import React, { useState, useEffect } from 'react';
import { Business } from '../types';
import { getOwnerBusinesses } from '../services/apiService';
import LoadingSpinner from './LoadingSpinner';
import Button from './Button';
import { APP_NAME } from '../constants';

const BusinessOwnerDashboard: React.FC = () => {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBusinesses = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const fetchedBusinesses = await getOwnerBusinesses();
        setBusinesses(fetchedBusinesses);
      } catch (err) {
        setError('Failed to load your businesses.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBusinesses();
  }, []);

  const handleDownloadQRCode = (businessId: string, businessName: string) => {
    const feedbackUrl = `${window.location.origin}/feedback?businessId=${businessId}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(feedbackUrl)}`;

    // Create a temporary link element to trigger download
    const link = document.createElement('a');
    link.href = qrCodeUrl;
    link.download = `${businessName}_Feedback_QR_Code.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    alert(`Downloading QR code for ${businessName}. URL: ${feedbackUrl}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-red-600 text-center text-lg">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8 sm:p-12">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl p-8 sm:p-10">
        <h1 className="text-4xl font-extrabold text-gray-900 text-center mb-4 sm:mb-8">
          {APP_NAME} Owner Dashboard
        </h1>

        <p className="text-gray-600 text-center text-lg mb-8 sm:mb-10">
          Manage your businesses and access feedback tools.
        </p>

        <div className="flex justify-end mb-6">
          <Button variant="primary" onClick={() => alert('Add New Business functionality (mock)')}>
            Add New Business
          </Button>
        </div>

        {businesses.length === 0 ? (
          <div className="text-center text-gray-500 text-xl py-10">
            No businesses registered yet. Click "Add New Business" to get started!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businesses.map((business) => (
              <div key={business.id} className="bg-gray-50 p-6 rounded-lg shadow-md flex flex-col items-center text-center border border-gray-200">
                <img
                  className="h-24 w-24 rounded-full object-cover mb-4 shadow-md border-2 border-indigo-200"
                  src={business.logoUrl}
                  alt={business.name}
                />
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {business.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  Business ID: <span className="font-mono bg-gray-200 px-2 py-1 rounded-md text-gray-700 break-all">{business.id}</span>
                </p>
                <div className="mb-4">
                    <p className="text-gray-700 font-medium mb-2">QR Code for Feedback:</p>
                    <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(window.location.origin + `?businessId=${business.id}`)}`}
                        alt={`QR Code for ${business.name}`}
                        className="w-32 h-32 mx-auto border border-gray-300 p-2 rounded-md shadow-inner bg-white"
                    />
                    <p className="text-sm text-gray-500 mt-2">Scan this code for direct feedback.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 mt-auto w-full">
                    <Button
                        variant="secondary"
                        size="sm"
                        className="flex-grow"
                        onClick={() => alert(`Viewing feedback for ${business.name} (mock functionality)`)}
                    >
                        View Feedback
                    </Button>
                    <Button
                        variant="primary"
                        size="sm"
                        className="flex-grow"
                        onClick={() => handleDownloadQRCode(business.id, business.name)}
                    >
                        Download QR
                    </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessOwnerDashboard;
