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
        <h1 className="font-display text-6xl font-bold tracking-[0.25em] uppercase text-trail-900" style={{ lineHeight: 1 }}>
          NATTHAN
        </h1>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1 w-10 bg-copper-500" />
          <div className="h-1 w-4 bg-copper-300" />
          <div className="h-1 w-2 bg-copper-200" />
          <span className="ml-2 text-trail-500 text-xs tracking-[0.25em] uppercase font-display">Sistema de Controle</span>
        </div>
      </div>

      <div className="bg-white rounded-r-lg shadow-xl overflow-hidden flex" style={{ borderLeft: '5px solid #ea580c' }}>
        <div className="flex-1 px-8 py-7">
          {serverError && (
            <div className="bg-red-50 border border-red-200 rounded px-3 py-2.5 text-sm text-red-700 mb-5 font-medium">
              {serverError}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Input id="email" label="Email" type="email" autoComplete="email" placeholder="seu@email.com" error={errors.email?.message} {...register('email')} />
            <Input id="password" label="Senha" type="password" autoComplete="current-password" placeholder="••••••" error={errors.password?.message} {...register('password')} />
            <div className="pt-2">
              <Button type="submit" fullWidth loading={isSubmitting}>Entrar</Button>
            </div>
          </form>

          <p className="text-center text-xs text-trail-500 mt-4">
            Não tem conta?{' '}
            <Link to="/register" className="text-copper-600 font-semibold hover:underline">Cadastrar</Link>
          </p>
        </div>
      </div>

      <p className="text-trail-500 text-xs mt-5 tracking-widest uppercase font-display">
        Natthan © {new Date().getFullYear()}
      </p>
    </div>
  );
}
