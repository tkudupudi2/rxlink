import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { User } from "@/lib/supabase/types";

export async function getOrCreateUser(): Promise<User | null> {
  const session = await auth0.getSession();
  if (!session?.user) return null;

  const supabase = createServerSupabaseClient();
  const auth0Id = session.user.sub;
  const email = session.user.email as string;
  const name = (session.user.name || session.user.nickname || "") as string;

  const { data: existingUser } = await supabase
    .from("users")
    .select("*")
    .eq("auth0_id", auth0Id)
    .single();

  if (existingUser) return existingUser as User;

  const { data: newUser, error } = await supabase
    .from("users")
    .insert({
      auth0_id: auth0Id,
      email,
      name,
      account_types: [],
      active_account_type: null,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating user:", error);
    return null;
  }

  return newUser as User;
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await auth0.getSession();
  if (!session?.user) return null;

  const supabase = createServerSupabaseClient();
  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("auth0_id", session.user.sub)
    .single();

  return data as User | null;
}
