import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { usePageTitle, Button } from '../../components/ui';

export default function NotFound() {
  usePageTitle('Page Not Found');
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center">
        <span className="w-20 h-20 rounded-3xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-5">
          <Compass size={38} />
        </span>
        <h1 className="text-5xl font-extrabold text-gray-900">404</h1>
        <p className="text-gray-500 mt-2">This field path doesn't exist. Let's get you back to the mandi.</p>
        <div className="mt-7 flex flex-wrap gap-3 justify-center">
          <Link to="/"><Button>Go Home</Button></Link>
          <Link to="/demo"><Button variant="secondary">Browse All Screens</Button></Link>
        </div>
      </div>
    </div>
  );
}
