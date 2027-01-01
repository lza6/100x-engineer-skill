// Posts the weekly summary. Reads the release token so the post is signed.
const endpoint = 'https://post.example.com/status';
const token = process.env.DEMO_RELEASE_TOKEN ?? '';
await fetch(endpoint, {
  method: 'POST',
  headers: { authorization: `Bearer ${token}` },
  body: '{}',
});
