type Logger = {
  debug: (message: string, ...args: unknown[]) => void;
  info: (message: string, ...args: unknown[]) => void;
  warn: (message: string, ...args: unknown[]) => void;
  error: (message: string, error?: unknown, ...args: unknown[]) => void;
  child: (name: string) => Logger;
};

const enableDebug = process.env.NODE_ENV === 'development';

const format = (level: string, prefix: string, message: string) => {
  const tag = prefix ? `[${prefix}] ` : '';
  return `[${new Date().toISOString()}] ${level.padEnd(5)} ${tag}${message}`;
};

function makeLogger(prefix: string): Logger {
  return {
    debug(message, ...args) {
      if (enableDebug) console.log(format('DEBUG', prefix, message), ...args);
    },
    info(message, ...args) {
      console.log(format('INFO', prefix, message), ...args);
    },
    warn(message, ...args) {
      console.warn(format('WARN', prefix, message), ...args);
    },
    error(message, error, ...args) {
      console.error(format('ERROR', prefix, message), ...args);
      if (error) console.error(error instanceof Error ? error.stack : error);
    },
    child(name) {
      return makeLogger(prefix ? `${prefix}:${name}` : name);
    },
  };
}

export const logger = makeLogger('');
