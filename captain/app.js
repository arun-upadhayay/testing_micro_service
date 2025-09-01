import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import connect from './db/db.js';
import captainRoutes from './routes/captain.routes.js';
import * as rabbitMq from './service/rabbit.js';

dotenv.config();
const app = express();

connect();
await rabbitMq.connect();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/', captainRoutes);

export default app;
