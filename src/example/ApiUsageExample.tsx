import React, { useEffect, useState } from 'react';
import HandleApiRequest from '@common/methods/axios/handle_requests';
import { AxiosStoreProvider } from '@common/context/axiosStore';
import { AppStoreProvider } from '@common/context/appStore';

// Example component showing how to use the API structure
const ApiUsageExample: React.FC = () => {
  const [businessTypes, setBusinessTypes] = useState([]);
  const [loading, setLoading] = useState(false);

  const apiHandler = HandleApiRequest();

  const fetchBusinessTypes = async () => {
    try {
      setLoading(true);
      const response = await apiHandler.handle_get_all_business_types_req();
      setBusinessTypes(response.data || []);
    } catch (error) {
      console.error('Error fetching business types:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (loginData: any) => {
    try {
      const response = await apiHandler.handle_login_req(loginData);
      console.log('Login successful:', response);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleSignup = async (signupData: any) => {
    try {
      const response = await apiHandler.handle_signup_req(signupData);
      console.log('Signup successful:', response);
    } catch (error) {
      console.error('Signup failed:', error);
    }
  };

  useEffect(() => {
    fetchBusinessTypes();
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">API Usage Example</h1>

      <div className="mb-4">
        <h2 className="text-lg font-semibold">Business Types</h2>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <ul>
            {businessTypes.map((type: any, index) => (
              <li key={index}>{JSON.stringify(type)}</li>
            ))}
          </ul>
        )}
        <button
          onClick={fetchBusinessTypes}
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Refresh Business Types
        </button>
      </div>

      <div className="mb-4">
        <h2 className="text-lg font-semibold">Example API Calls</h2>
        <button
          onClick={() => handleLogin({ email: 'test@example.com', password: 'password' })}
          className="mr-2 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Test Login
        </button>
        <button
          onClick={() => handleSignup({ name: 'Test User', email: 'test@example.com', password: 'password' })}
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
        >
          Test Signup
        </button>
      </div>
    </div>
  );
};

// Main component with providers
const ApiUsageExampleWithProviders: React.FC = () => {
  return (
    <AppStoreProvider>
      <AxiosStoreProvider>
        <ApiUsageExample />
      </AxiosStoreProvider>
    </AppStoreProvider>
  );
};

export default ApiUsageExampleWithProviders;