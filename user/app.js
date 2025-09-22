import express from 'express';
import userRoutes from './routes/user.routes.js';
import cookieParser from 'cookie-parser';
import { connect as connectRabbit } from "./service/rabbit.js"; // RabbitMQ connect


import dotenv from 'dotenv';
dotenv.config();

import connect from './db/db.js'; // DB connect

const app = express();

// Initialize connections
await connect();          // DB
await connectRabbit();    // RabbitMQ

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/', userRoutes);

export default app;
