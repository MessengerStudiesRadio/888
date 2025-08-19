import React from 'react';
import MailIcon from '../components/icons/MailIcon';

interface AwaitingVerificationProps {
  username: string;
  onVerify: (username: string) => void;
  onNavigateToLogin: () => void;
}

const AwaitingVerification: React.FC<AwaitingVerificationProps> = ({ username, onVerify, onNavigateToLogin }) => {
  return (
    <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-xl shadow-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
      <MailIcon className="w-16 h-16 text-primary-400 mx-auto mb-4" />
      <h2 className="text-2xl md:text-3xl font-bold text-center text-primary-400 mb-2">Verify Your Email</h2>
      <p className="text-center text-gray-700 dark:text-gray-300 mb-6 text-sm md:text-base">
        A verification email from <span className="font-semibold text-primary-500 dark:text-primary-300">info@messengerstudies.com</span> has been sent to complete your registration.
      </p>
      <p className="text-center text-gray-500 dark:text-gray-400 mb-8 text-sm">
        For this demo, click the button below to simulate the email verification process.
      </p>

      <button
        onClick={() => onVerify(username)}
        className="w-full py-3 bg-primary-500 text-white dark:text-gray-900 font-bold rounded-lg hover:bg-primary-400 transition-colors duration-300 shadow-lg"
      >
        Verify Account
      </button>
      
      <p className="text-center text-gray-500 dark:text-gray-400 mt-6">
        Already verified?{' '}
        <button onClick={onNavigateToLogin} className="font-medium text-primary-500 dark:text-primary-400 hover:underline">
          Log In
        </button>
      </p>
      <p className="text-center text-xs text-gray-500 mt-8">&copy; Messenger Studies 2025</p>
    </div>
  );
};

export default AwaitingVerification;