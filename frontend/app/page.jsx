import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0a] text-white p-24">
      <h1 className="text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-zinc-300 to-zinc-500">
        AI Operating System
      </h1>
      <p className="text-xl mb-10 max-w-2xl text-center text-zinc-400">
        Your intelligent productivity platform. Manage tasks, remember everything, and orchestrate workflows with AI.
      </p>
      
      <div className="flex gap-4">
        <Link href="/dashboard" className="px-8 py-3 bg-white hover:bg-zinc-200 text-black rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]">
          Go to Dashboard
        </Link>
      </div>
    </main>
  );
}
