import express, { Request, Response } from 'express';
import routes from './routes/index.js';
import sequelize from './config/index.js';

const app = express();

sequelize.sync({force: false})

app.use(express.json());

app.use(routes);

app.get('/', (req: Request, res: Response) => {
  res.send(`Server is running just fine!`);
});

export default app;