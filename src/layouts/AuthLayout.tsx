import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        backgroundColor: '#f0ebe0',
        backgroundImage: `
          repeating-linear-gradient(
            -55deg,
            transparent,
            transparent 18px,
            rgba(0,0,0,0.028) 18px,
            rgba(0,0,0,0.028) 20px
          )
        `,
      }}
    >
      <Outlet />
    </div>
  );
}
