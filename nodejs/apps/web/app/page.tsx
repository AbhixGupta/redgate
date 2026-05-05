export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-3xl text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
            RedGate Session Tracker
          </h1>
          <p className="text-2xl text-gray-600 dark:text-gray-300">
            v2.0 - Node.js Edition
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 space-y-4">
          <p className="text-lg text-gray-700 dark:text-gray-300">
            🚀 Modern Stack: Next.js 14 + Fastify + TypeScript
          </p>
          <p className="text-lg text-gray-700 dark:text-gray-300">
            🎨 Tailwind CSS + shadcn/ui + Material Design 3
          </p>
          <p className="text-lg text-gray-700 dark:text-gray-300">
            ⚡ Drizzle ORM + PostgreSQL + JWT Auth
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-8">
          <div className="bg-purple-100 dark:bg-purple-900/20 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-2">🏗️ In Progress</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Phase 1: Foundation Setup
            </p>
          </div>
          <div className="bg-indigo-100 dark:bg-indigo-900/20 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-2">📅 Timeline</h3>
            <p className="text-gray-600 dark:text-gray-400">
              13 days (2.5 weeks)
            </p>
          </div>
        </div>

        <div className="text-sm text-gray-500 dark:text-gray-400 mt-8">
          Built with ❤️ by the RedGate Team
        </div>
      </div>
    </main>
  );
}
