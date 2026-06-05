import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('Las contraseñas no coinciden');
      return;
    }
    try {
      await register(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950">
      <div className="bg-slate-800/80 backdrop-blur-lg p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-700">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-500 mb-6">
          Crear Cuenta
        </h1>
        {error && <p className="text-red-400 mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email" placeholder="Correo electrónico"
            value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 bg-slate-700 rounded-lg border border-slate-600 focus:border-cyan-400 outline-none"
            required
          />
          <input
            type="password" placeholder="Contraseña"
            value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 bg-slate-700 rounded-lg border border-slate-600 focus:border-cyan-400 outline-none"
            required
          />
          <input
            type="password" placeholder="Confirmar contraseña"
            value={confirm} onChange={(e) => setConfirm(e.target.value)}
            className="w-full p-3 bg-slate-700 rounded-lg border border-slate-600 focus:border-cyan-400 outline-none"
            required
          />
          <button type="submit" className="w-full py-3 bg-gradient-to-r from-cyan-400 to-violet-500 rounded-lg font-semibold hover:opacity-90 transition">
            Registrarse
          </button>
        </form>
        <p className="mt-4 text-slate-400">
          ¿Ya tienes cuenta? <Link to="/login" className="text-cyan-400 hover:underline">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}