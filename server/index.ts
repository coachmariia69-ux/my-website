import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

// Validate Square environment variables
function validateSquareEnvironment() {
  const requiredVars = {
    SQUARE_ACCESS_TOKEN: process.env.SQUARE_ACCESS_TOKEN,
    SQUARE_LOCATION_ID: process.env.SQUARE_LOCATION_ID,
    SQUARE_ENVIRONMENT: process.env.SQUARE_ENVIRONMENT
  };

  const missing = Object.entries(requiredVars)
    .filter(([_, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    console.error('Missing required Square environment variables:', missing.join(', '));
    console.error('Please set the following environment variables for Square integration to work:');
    missing.forEach(varName => {
      console.error(`  - ${varName}`);
    });
    console.warn('Square integration will be disabled. Using fallback mock services.');
    return false;
  }

  // Validate Square environment value
  const validEnvironments = ['sandbox', 'production'];
  if (!validEnvironments.includes(process.env.SQUARE_ENVIRONMENT!.toLowerCase())) {
    console.error(`Invalid SQUARE_ENVIRONMENT: ${process.env.SQUARE_ENVIRONMENT}. Must be 'sandbox' or 'production'.`);
    return false;
  }

  console.log(`Square integration enabled (${process.env.SQUARE_ENVIRONMENT} environment)`);
  return true;
}

const app = express();

// Trust proxy for production deployment behind load balancers
app.set('trust proxy', true);

// Configure body parsing with raw body capture for webhooks
app.use(express.json({ 
  verify: (req: any, res, buf) => {
    // Capture raw body for Square webhook signature verification
    if (req.originalUrl && req.originalUrl.startsWith('/api/webhooks/square')) {
      req.rawBody = buf;
    }
  }
}));
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Validate Square environment before starting
  const squareConfigValid = validateSquareEnvironment();
  process.env.SQUARE_CONFIG_VALID = squareConfigValid.toString();

  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
