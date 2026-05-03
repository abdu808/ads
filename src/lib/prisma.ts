import { PrismaClient } from '.prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const getDatabaseUrl = () => {
  const url = process.env.DATABASE_URL || 'file:./prisma/dev.db'
  // Strip "file:" prefix for better-sqlite3
  return url.replace(/^file:/, '')
}

const prismaClientSingleton = () => {
  const adapter = new PrismaBetterSqlite3({ url: getDatabaseUrl() })
  return new PrismaClient({ adapter })
}

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

export const prisma = globalThis.prisma ?? prismaClientSingleton()

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma
