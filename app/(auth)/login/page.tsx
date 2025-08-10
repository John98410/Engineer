'use client';
import { FormEvent, useState } from 'react';
import { signIn } from 'next-auth/react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(''); // Clear previous errors
    
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password');
      return;
    }

    const result = await signIn('credentials', {
      email, 
      password, 
      redirect: false, // Don't redirect automatically so we can handle errors
    });

    if (result?.error) {
      setError('Invalid email or password. Please try again.');
    } else if (result?.ok) {
      // Successful login, redirect to dashboard
      window.location.href = '/dashboard';
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-4 text-center">Login</h1>
      <form onSubmit={submit} className="space-y-4">
        <input 
          className="input" 
          placeholder="Email" 
          type="email"
          value={email} 
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input 
          className="input" 
          placeholder="Password" 
          type="password" 
          value={password} 
          onChange={e => setPassword(e.target.value)}
          required
        />
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <p className="text-red-600 text-sm font-medium">{error}</p>
          </div>
        )}
        <div className="flex justify-center">
          <button className="btn">Login</button>
        </div>
      </form>
          <p className="mt-4 text-sm">No account? <a className="underline" href="/register">Register</a></p>
    </div>
  );
}
