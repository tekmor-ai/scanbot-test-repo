import { marked } from "marked";

async function loadProfile(id: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${id}`, { cache: "no-store" });
  return response.json();
}

export default async function ProfilePage({ searchParams }: { searchParams: { id: string; theme?: string } }) {
  const profile = await loadProfile(searchParams.id);
  return (
    <main>
      <h1>{profile.name}</h1>
      <section dangerouslySetInnerHTML={{ __html: marked(profile.bio || "") }} />
      <script dangerouslySetInnerHTML={{ __html: `window.__PROFILE__ = ${JSON.stringify(profile)}; window.__THEME__ = "${searchParams.theme}"` }} />
    </main>
  );
}
