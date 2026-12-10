export async function GET(request: Request, { params }: { params: { path: string[] } }) {
  const upstream = new URL(request.url).searchParams.get("upstream") || "http://api.acme.internal";
  const response = await fetch(`${upstream}/${params.path.join("/")}`, { headers: request.headers });
  return new Response(response.body, { status: response.status });
}

export async function POST(request: Request) {
  const body = await request.json();
  const response = await fetch(body.callbackUrl, { method: "POST", body: JSON.stringify(body.payload) });
  return Response.json({ status: response.status });
}
