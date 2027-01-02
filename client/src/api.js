import { supabase } from "./lib/supabase";

function fail(message) {
  throw new Error(message);
}

async function currentUser() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return null;
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id,email,name,picture,role")
    .eq("id", session.user.id)
    .single();
  if (error) {
    if (error.code === "PGRST116") {
      return {
        id: session.user.id,
        email: session.user.email,
        name: session.user.user_metadata?.name || session.user.email?.split("@")[0] || "User",
        picture: session.user.user_metadata?.picture || null,
        role: "reader"
      };
    }
    fail(error.message);
  }
  return profile;
}

async function posts(status) {
  let query = supabase
    .from("posts")
    .select("*, author:profiles(name,picture), reactions(emoji)")
    .order("published_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) fail(error.message);
  return (data || []).map(normalizePost);
}

function normalizePost(post) {
  const reactions = {};
  for (const item of post.reactions || []) reactions[item.emoji] = (reactions[item.emoji] || 0) + 1;
  return {
    ...post,
    author_name: post.author?.name || "Amin Islam",
    reactions
  };
}

async function postById(id) {
  const { data, error } = await supabase
    .from("posts")
    .select("*, author:profiles(name,picture), reactions(emoji,user_id)")
    .eq("id", id)
    .eq("status", "published")
    .single();
  if (error) fail(error.message);
  const post = normalizePost(data);
  const { data: { session } } = await supabase.auth.getSession();
  post.user_reaction = session?.user
    ? (data.reactions || []).find((item) => item.user_id === session.user.id)?.emoji || ""
    : "";
  return post;
}

async function comments(postId) {
  const { data, error } = await supabase
    .from("comments")
    .select("*, profiles(name,picture)")
    .eq("post_id", postId)
    .order("created_at");
  if (error) fail(error.message);
  return (data || []).map((comment) => ({
    ...comment,
    name: comment.profiles?.name,
    picture: comment.profiles?.picture
  }));
}

export async function api(path, options = {}) {
  const method = options.method || "GET";
  const body = options.body ? JSON.parse(options.body) : undefined;

  if (path === "/api/auth/me") return { user: await currentUser() };
  if (path === "/api/auth/logout" && method === "POST") {
    const { error } = await supabase.auth.signOut();
    if (error) fail(error.message);
    return { ok: true };
  }
  if (path === "/api/auth/login" && method === "POST") {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: body.email,
      password: body.password
    });
    if (error) fail(error.message);
    return { user: await currentUser() || data.user };
  }
  if (path === "/api/auth/signup" && method === "POST") {
    const { data, error } = await supabase.auth.signUp({
      email: body.email,
      password: body.password,
      options: { data: { name: body.name } }
    });
    if (error) fail(error.message);
    return { user: data.user, needsConfirmation: !data.session };
  }

  if (path === "/api/posts" && method === "GET") return posts("published");
  if (path === "/api/admin/posts" && method === "GET") {
    const user = await currentUser();
    if (user?.role !== "admin") fail("Admin access required");
    return posts();
  }
  if (path === "/api/admin/posts" && method === "POST") {
    const user = await currentUser();
    if (user?.role !== "admin") fail("Admin access required");
    const { data, error } = await supabase.from("posts").insert({
      author_id: user.id,
      title: body.title,
      content: body.content,
      featured_image: body.featuredImage || null,
      status: body.status,
      published_at: body.status === "published" ? new Date().toISOString() : null
    }).select().single();
    if (error) fail(error.message);
    return data;
  }

  const postMatch = path.match(/^\/api\/posts\/([^/]+)$/);
  if (postMatch && method === "GET") return postById(postMatch[1]);

  const adminPostMatch = path.match(/^\/api\/admin\/posts\/([^/]+)$/);
  if (adminPostMatch && method === "PUT") {
    const user = await currentUser();
    if (user?.role !== "admin") fail("Admin access required");
    const { data, error } = await supabase.from("posts").update({
      title: body.title,
      content: body.content,
      featured_image: body.featuredImage || null,
      status: body.status,
      published_at: body.status === "published" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    }).eq("id", adminPostMatch[1]).select().single();
    if (error) fail(error.message);
    return data;
  }
  if (adminPostMatch && method === "DELETE") {
    const user = await currentUser();
    if (user?.role !== "admin") fail("Admin access required");
    const { error } = await supabase.from("posts").delete().eq("id", adminPostMatch[1]);
    if (error) fail(error.message);
    return null;
  }

  const reactionMatch = path.match(/^\/api\/posts\/([^/]+)\/reactions$/);
  if (reactionMatch && method === "PUT") {
    const user = await currentUser();
    if (!user) fail("Authentication required");
    const { error } = await supabase.from("reactions").upsert({
      post_id: reactionMatch[1],
      user_id: user.id,
      emoji: body.emoji
    }, { onConflict: "post_id,user_id" });
    if (error) fail(error.message);
    return { ok: true };
  }
  if (reactionMatch && method === "DELETE") {
    const user = await currentUser();
    if (!user) fail("Authentication required");
    const { error } = await supabase.from("reactions")
      .delete().eq("post_id", reactionMatch[1]).eq("user_id", user.id);
    if (error) fail(error.message);
    return { ok: true };
  }

  const commentsMatch = path.match(/^\/api\/posts\/([^/]+)\/comments$/);
  if (commentsMatch && method === "GET") return comments(commentsMatch[1]);
  if (commentsMatch && method === "POST") {
    const user = await currentUser();
    if (!user) fail("Authentication required");
    const { data, error } = await supabase.from("comments").insert({
      post_id: commentsMatch[1],
      user_id: user.id,
      content: body.content
    }).select().single();
    if (error) fail(error.message);
    return data;
  }

  const commentMatch = path.match(/^\/api\/comments\/([^/]+)$/);
  if (commentMatch && method === "PUT") {
    const { data, error } = await supabase.from("comments").update({
      content: body.content,
      updated_at: new Date().toISOString()
    }).eq("id", commentMatch[1]).select().single();
    if (error) fail(error.message);
    return data;
  }
  if (commentMatch && method === "DELETE") {
    const { error } = await supabase.from("comments").delete().eq("id", commentMatch[1]);
    if (error) fail(error.message);
    return null;
  }

  fail(`Unsupported API operation: ${method} ${path}`);
}
