"use server";

import { signIn, signOut } from "@/auth";

export async function signInWithGitHub() {
  await signIn("github", { redirectTo: "/?autostart=1" });
}

export async function signOutOfGitHub() {
  await signOut({ redirectTo: "/" });
}
