import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        backgroundColor: '#0e0f12',
        backgroundImage: `
          radial-gradient(ellipse at 15% 85%, rgba(234, 88, 12, 0.12) 0%, transparent 55%),
          radial-gradient(ellipse at 85% 15%, rgba(249, 115, 22, 0.07) 0%, transparent 50%),
          repeating-linear-gradient(
            -45deg,
            transparent,
            transparent 24px,
            rgba(255,255,255,0.012) 24px,
            rgba(255,255,255,0.012) 25px
          )
        `,
      }}
    >
      <Outlet />
    </div>
  );
}
