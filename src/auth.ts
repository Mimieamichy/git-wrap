import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [
    GitHub({
      authorization: {
        params: {
          // Request ONLY read:user. Never request repo scope.
          scope: "read:user",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account?.access_token) {
        token.accessToken = account.access_token;
      }
      if (profile && "login" in profile && typeof profile.login === "string") {
        token.githubLogin = profile.login;
      }
      return token;
    },
    async session({ session, token }) {
      // Never expose accessToken to client session.
      if (session.user && typeof token.githubLogin === "string") {
        session.user.name = token.githubLogin;
      }
      return session;
    },
  },
});
