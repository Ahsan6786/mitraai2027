module.exports = {
  apps: [
    {
      name: 'mitra-ai-production',
      cwd: '/var/www/mitra-ai',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -H 127.0.0.1 -p 3000',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '550M',
      env: {
        NODE_ENV: 'production',
        PORT: '3000',
        HOSTNAME: '127.0.0.1',
        NODE_OPTIONS: '--max-old-space-size=512',
      },
      out_file: '/var/log/mitra-ai/out.log',
      error_file: '/var/log/mitra-ai/error.log',
      merge_logs: true,
      time: true,
      kill_timeout: 5000,
    },
  ],
}
