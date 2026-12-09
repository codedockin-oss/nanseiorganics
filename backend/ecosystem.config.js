module.exports = {
  apps: [
    {
      name: 'nansei-backend',
      script: './server.js',

      // Lightsail $5 plan = 1 vCPU — fork mode is more stable than cluster on single-core
      exec_mode: 'fork',
      instances: 1,

      autorestart: true,
      watch: false,
      max_restarts: 10,
      restart_delay: 3000,
      max_memory_restart: '350M',

      wait_ready: true,
      listen_timeout: 15000,
      kill_timeout: 15000,
      shutdown_with_message: true,

      out_file: '/var/www/nansei/backend/logs/out.log',
      error_file: '/var/www/nansei/backend/logs/error.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',

      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      env_development: {
        NODE_ENV: 'development',
        PORT: 5000,
      },
    },
  ],
};
