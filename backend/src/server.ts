import express, { Request, Response } from 'express';
import routes from './routes/index.js';
import sequelize from './config/index.js';
import { metricsMiddleware } from './metrics.js';

const app = express();

sequelize.sync({force: false})

app.use(metricsMiddleware);
app.use(express.json());

// Usado pelo HEALTHCHECK do container, pelo Nginx e pelos testes de integração/pós-deploy.
app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok' });
  } catch {
    res.status(503).json({ status: 'error', database: 'unreachable' });
  }
});

app.use(routes);

app.get('/', (req: Request, res: Response) => {
  res.send(`Server is running just fine!`);
});

export default app;