import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/hooks/useAuth';
import { Button, Input } from '@/components/ui';
import { loginSchema } from '@/types/auth';
import type { LoginFormData } from '@/types/auth';

export default function LoginPage() {
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);
    try {
      await login(data);
    } catch {
      setServerError('Email ou senha incorretos.');
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="mb-7">
        <h1 className="font-display text-6xl font-bold tracking-[0.25em] uppercase text-white" style={{ lineHeight: 1 }}>
          NATTHAN
        </h1>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1 w-10 bg-copper-500" />
          <div className="h-1 w-4 bg-copper-600/60" />
          <div className="h-1 w-2 bg-copper-700/40" />
          <span className="ml-2 text-carbon-400 text-xs tracking-[0.25em] uppercase font-display">Sistema de Controle</span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-auth overflow-hidden flex" style={{ borderLeft: '4px solid #ea580c' }}>
        <div className="flex-1 px-8 py-7">
          {serverError && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 text-sm text-red-600 mb-5 font-medium">
              {serverError}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Input id="email" label="Email" type="email" autoComplete="email"
              placeholder="seu@email.com" error={errors.email?.message} {...register('email')} />
            <Input id="password" label="Senha" type="password" autoComplete="current-password"
              placeholder="••••••" error={errors.password?.message} {...register('password')} />
            <div className="pt-2">
              <Button type="submit" fullWidth loading={isSubmitting}>Entrar</Button>
            </div>
          </form>

          <p className="text-center text-xs text-trail-400 mt-4">
            Não tem conta?{' '}
            <Link to="/register" className="text-copper-600 font-semibold hover:underline">Cadastrar</Link>
          </p>
        </div>
      </div>

      <p className="text-carbon-500 text-xs mt-5 tracking-widest uppercase font-display text-center">
        Natthan © {new Date().getFullYear()}
      </p>
    </div>
  );
}
