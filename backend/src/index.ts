import app from './server.js';
import { startMetricsServer } from './metrics.js';

const port = process.env.PORT || 3000;
const metricsPort = Number(process.env.METRICS_PORT) || 9464;

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

startMetricsServer(metricsPort);
