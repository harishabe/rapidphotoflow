import { FastifyRequest, FastifyReply } from 'fastify';

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    user: JwtPayload;
  }
}

// Authentication hook
export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  try {
    // Check if Authorization header exists
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      request.log?.warn('No Authorization header found');
      return reply.status(401).send({
        success: false,
        message: 'Unauthorized - Missing token',
      });
    }

    // Verify JWT token
    await request.jwtVerify();
    request.user = request.user as JwtPayload;
  } catch (error: any) {
    // Log the error for debugging
    request.log?.error({ 
      error: error.message,
      code: error.code,
      name: error.name,
      headers: request.headers.authorization ? 'present' : 'missing'
    }, 'Authentication failed');
    
    // Return early to prevent further execution
    return reply.status(401).send({
      success: false,
      message: 'Unauthorized - Invalid or missing token',
    });
  }
}

// Authorization hook (role-based)
export function authorize(...roles: string[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.user) {
      return reply.status(401).send({
        success: false,
        message: 'Unauthorized',
      });
    }

    const user = request.user as JwtPayload;
    if (!roles.includes(user.role)) {
      return reply.status(403).send({
        success: false,
        message: 'Forbidden - Insufficient permissions',
      });
    }
  };
}
