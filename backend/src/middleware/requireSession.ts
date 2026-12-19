import {type Request, type Response, type NextFunction} from 'express'
import { descopeClient } from '../config/descope'
import { ensureUser } from '../repositories/user.repository'


export type AuthContext = {
    authUserId: string,
    email?: string,
    name?: string,
    userId: string,
    token: Record<string, unknown>
}

declare global {
    namespace Express{
        interface Request {
            auth?: AuthContext
        }
    }
}

export async function requireSession(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const header = req.headers.authorization
    const token = header?.startsWith("Bearer ") ?
    header.slice("Bearer ".length).trim() : null;

    if(!token){
        res.status(401).json({error: "Unauthorized — no token"})
        return
    }

    // Step 1: validate the JWT with Descope
    let authInfo: Awaited<ReturnType<typeof descopeClient.validateSession>>;
    try {
        authInfo = await descopeClient.validateSession(token)
    } catch (err) {
        console.error("[requireSession] token validation failed:", err)
        res.status(401).json({error: "Invalid or expired session token"})
        return
    }

    // Step 2: upsert user in DB
    try {
        const claims = authInfo.token as Record<string, unknown>
        const authUserId = String(claims.sub ?? "")
        const email = typeof claims.email === "string" ? claims.email : undefined;

        const user = await ensureUser({authUserId, email})

        req.auth = {
            authUserId,
            email,
            name: typeof claims.name === 'string' ? claims.name : undefined,
            userId: user.id,
            token: claims,
        }

        next()
    } catch (err) {
        console.error("[requireSession] DB error in ensureUser:", err)
        res.status(500).json({error: "Internal server error — DB unavailable"})
    }
}



