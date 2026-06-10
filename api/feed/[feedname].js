export default async function handler(req, res) {
  const { feedname } = req.query;
  const apiKey = process.env.VITE_WOOT_API_KEY || process.env.WOOT_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'Woot API key is not configured on Vercel backend' });
  }

  if (!feedname) {
    return res.status(400).json({ error: 'Feed name parameter is required' });
  }

  try {
    const response = await fetch(`https://developer.woot.com/feed/${feedname}`, {
      headers: {
        'Accept': 'application/json',
        'x-api-key': apiKey
      }
    });

    if (!response.ok) {
      return res.status(response.status).json({ 
        error: `Woot API returned error status ${response.status} (${response.statusText})` 
      });
    }

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: `Internal Server Error: ${error.message}` });
  }
}
