import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(request: NextRequest) {
  try {
    const { username } = await request.json()
    if (!username) return NextResponse.json({ error: 'Username required' }, { status: 400 })

    // Fetch GitHub profile
    const ghRes = await fetch(`https://api.github.com/users/${username}`, {
      headers: { 'Accept': 'application/vnd.github.v3+json' }
    })
    
    if (!ghRes.ok) {
      if (ghRes.status === 404) return NextResponse.json({ error: 'GitHub user not found' }, { status: 404 })
      throw new Error('Failed to fetch GitHub profile')
    }

    const profile = await ghRes.json()

    // Fetch repos
    const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=30&sort=updated`, {
      headers: { 'Accept': 'application/vnd.github.v3+json' }
    })
    const repos = await reposRes.json()

    const repoInfo = Array.isArray(repos) ? repos.slice(0, 10).map((r: any) => ({
      name: r.name,
      description: r.description,
      stars: r.stargazers_count,
      language: r.language,
      fork: r.fork
    })) : []

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are a brutally honest dev profile critic. Be funny and savage. Respond only with valid JSON.' },
        { role: 'user', content: `Roast this GitHub profile.

PROFILE:
- Username: ${profile.login}
- Name: ${profile.name || 'Not set'}
- Bio: ${profile.bio || 'No bio'}
- Public repos: ${profile.public_repos}
- Followers: ${profile.followers}
- Following: ${profile.following}
- Created: ${profile.created_at}

TOP REPOS:
${repoInfo.map((r: any) => `- ${r.name} (${r.language || 'no language'}, ${r.stars} stars): ${r.description || 'no description'}`).join('\n')}

Respond with ONLY valid JSON:
{
  "overallScore": <0-100>,
  "verdict": "<Short verdict like 'Senior Dev Energy' or 'Tutorial Hell Survivor' or 'Ghost Account'>",
  "roast": "<2-3 sentences of savage but funny roasting>",
  "categories": [
    { "name": "Profile Setup", "score": <0-100>, "feedback": "<1-2 sentences about bio, name, etc>" },
    { "name": "Repo Quality", "score": <0-100>, "feedback": "<1-2 sentences>" },
    { "name": "Activity Level", "score": <0-100>, "feedback": "<1-2 sentences>" },
    { "name": "Language Diversity", "score": <0-100>, "feedback": "<1-2 sentences>" },
    { "name": "Star Power", "score": <0-100>, "feedback": "<1-2 sentences>" },
    { "name": "Open Source Cred", "score": <0-100>, "feedback": "<1-2 sentences>" }
  ]
}

Common GitHub sins: empty profiles, only forks, tutorial repos, no READMEs, dead projects.` }
      ],
      temperature: 0.8,
      max_tokens: 1500,
    })

    const text = completion.choices[0]?.message?.content || ''
    const cleaned = text.replace(/```json\n?|\n?```/g, '').trim()
    return NextResponse.json(JSON.parse(cleaned))
  } catch (error: any) {
    console.error('GitHub roast error:', error)
    return NextResponse.json({ error: error.message || 'Failed to roast profile' }, { status: 500 })
  }
}
