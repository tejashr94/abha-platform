/**
 * Centralized logging utility for security auditing, error monitoring, and tracing.
 */
export const logger = {
  info: (message, meta = {}) => {
    const timestamp = new Date().toISOString();
    console.log(
      JSON.stringify({ level: "INFO", timestamp, message, ...meta })
    );
  },
  warn: (message, meta = {}) => {
    const timestamp = new Date().toISOString();
    console.warn(
      JSON.stringify({ level: "WARN", timestamp, message, ...meta })
    );
  },
  error: (message, error, meta = {}) => {
    const timestamp = new Date().toISOString();
    const errorDetails =
      error instanceof Error
        ? { errorMessage: error.message, errorStack: error.stack }
        : { errorMessage: String(error) };

    console.error(
      JSON.stringify({
        level: "ERROR",
        timestamp,
        message,
        ...errorDetails,
        ...meta,
      })
    );
  },
  audit: (actorId, action, targetPatientId, meta = {}) => {
    const timestamp = new Date().toISOString();
    console.log(
      JSON.stringify({
        level: "AUDIT",
        timestamp,
        actorId,
        action,
        targetPatientId,
        ...meta,
      })
    );
  },
};
