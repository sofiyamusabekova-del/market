import { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from './prisma';

/**
 * Демо-вход без пароля разрешён только при явном флаге и никогда в production.
 * Демо-пользователь всегда получает роль CUSTOMER (см. lib/admin-auth.ts).
 */
export const DEMO_LOGIN_ENABLED =
  process.env.ENABLE_DEMO_LOGIN === 'true' && process.env.NODE_ENV !== 'production';

const providers: NextAuthOptions['providers'] = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

if (DEMO_LOGIN_ENABLED) {
  providers.push(
    CredentialsProvider({
      id: 'demo-google',
      name: 'Demo Login',
      credentials: {},
      async authorize() {
        return {
          id: 'user-demo',
          name: 'Demo User',
          email: 'demo-customer@voltstore.test',
          image: null,
        };
      },
    })
  );
}

export const authOptions: NextAuthOptions = {
  providers,
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async signIn({ user, account }) {
      if (!user.email) return true;

      // Persist or update user in Neon Postgres DB
      if (prisma) {
        try {
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email },
            include: { accounts: true },
          });

          if (!existingUser) {
            const created = await prisma.user.create({
              data: {
                email: user.email,
                fullName: user.name || 'Customer',
                role: 'CUSTOMER',
              },
            });

            if (account) {
              await prisma.account.create({
                data: {
                  userId: created.id,
                  type: account.type || 'oauth',
                  provider: account.provider || 'google',
                  providerAccountId: account.providerAccountId || created.id,
                  access_token: account.access_token,
                  token_type: account.token_type,
                  scope: account.scope,
                  id_token: account.id_token,
                },
              });
            }
          } else {
            // Update name if changed
            if (user.name && user.name !== existingUser.fullName) {
              await prisma.user.update({
                where: { id: existingUser.id },
                data: { fullName: user.name },
              });
            }

            // Link account if not linked yet
            if (account && !existingUser.accounts.some((a) => a.provider === account.provider)) {
              await prisma.account.create({
                data: {
                  userId: existingUser.id,
                  type: account.type || 'oauth',
                  provider: account.provider,
                  providerAccountId: account.providerAccountId,
                  access_token: account.access_token,
                  token_type: account.token_type,
                  scope: account.scope,
                  id_token: account.id_token,
                },
              });
            }
          }
        } catch (err) {
          console.error('Error persisting user to database:', err);
        }
      }

      return true;
    },

    async jwt({ token, user, account }) {
      if (user) {
        token.provider = account?.provider;
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;

        // Fetch user id and role from DB if available
        if (prisma && user.email) {
          try {
            const dbUser = await prisma.user.findUnique({
              where: { email: user.email },
            });
            if (dbUser) {
              token.id = dbUser.id;
              token.role = dbUser.role;
            }
          } catch (err) {
            console.error('Error attaching db user to token:', err);
          }
        }
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id || token.sub;
        (session.user as any).role = token.role || 'CUSTOMER';
        (session.user as any).provider = token.provider;
      }
      return session;
    },
  },
  // В development NextAuth сам сгенерирует временный секрет; в production обязателен NEXTAUTH_SECRET.
  secret: process.env.NEXTAUTH_SECRET,
};
