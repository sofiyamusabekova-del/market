import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';

const globalForPrisma = globalThis as unknown as {
  prismaClient: PrismaClient | undefined;
};

function getClient(connectionString: string): PrismaClient {
  if (!globalForPrisma.prismaClient) {
    // WebSocket pool, not the HTTP driver: nested writes (order + items) and upserts
    // run in a transaction, which the HTTP driver rejects ("Transactions are not supported
    // in HTTP mode"). Node 22+ provides the global WebSocket the driver uses.
    const adapter = new PrismaNeon({ connectionString });
    globalForPrisma.prismaClient = new PrismaClient({ adapter });
  }
  return globalForPrisma.prismaClient;
}

function createPrisma(): PrismaClient | null {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString || connectionString.includes('sample_pass')) {
    return null;
  }

  // The client is created on first use, not on import: `next build` imports every route
  // in worker processes, and a worker that exits holding a live client crashes on Windows
  // (exit code 0xC0000005). Callers still check `if (!prisma)` for "no database".
  return new Proxy({} as PrismaClient, {
    get(_target, prop) {
      const client = getClient(connectionString);
      const value = Reflect.get(client, prop, client);
      return typeof value === 'function' ? value.bind(client) : value;
    },
  });
}

export const prisma = createPrisma();
