export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-[430px]">{children}</div>
    </div>
  )
}
