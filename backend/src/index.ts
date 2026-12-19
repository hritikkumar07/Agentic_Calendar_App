import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { getPool } from './db/pool';
import { connectionRouter } from './routes/connection.routes.js'
import { descopeClient } from './config/descope.js'

const app = express();
const port = Number(process.env.PORT) || 4000;
const appOrigin = process.env.APP_URL ?? "http://localhost:3000"

app.use(
    cors({
        origin: appOrigin,
        credentials: true 
    })
)

app.use(express.json())

app.get("/health", async(_req, res)=> {
    try {
        await getPool().query("SELECT 1")
        res.json({status: "ok", service: "agentic-calendar-app", database: "up"});
        
    } catch (error) {
        res.status(503).json({
            status: "error",
            service: "agentic-calendar-app",
            database: "down",
            message: String(error),
        });
        
    }
});

// Token-only test — no DB needed
app.get("/api/auth-test", async(req, res)=> {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : null;
    if (!token) { res.status(401).json({ error: "No token" }); return; }
    try {
        const info = await descopeClient.validateSession(token);
        res.json({ ok: true, sub: (info.token as Record<string, unknown>).sub });
    } catch (err) {
        res.status(401).json({ ok: false, error: String(err) });
    }
});

app.use("/api/connections", connectionRouter);

app.listen(port, ()=>{
    console.log(`Agentic Calendar App is running on port: ${port}`);
    console.log(`DESCOPE_PROJECT_ID: ${process.env.DESCOPE_PROJECT_ID}`);
});