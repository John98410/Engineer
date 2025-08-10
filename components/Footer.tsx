'use client';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-6">
          <div className="text-center">
            <p className="text-gray-400 text-sm">
              © {currentYear} Engineer. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
