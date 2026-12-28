import express from 'express';
import path from 'node:path';
import app from './api/hub.js';
const server=express();
server.use('/api/hub',app);
server.get('/healthz',(req,res)=>res.send('ok'));
server.use(express.static(path.resolve('dist')));
server.get('/{*splat}',(req,res)=>res.sendFile(path.resolve('dist/index.html')));
server.listen(process.env.PORT||3001,'0.0.0.0',()=>console.log('HomelyHub listening'));
