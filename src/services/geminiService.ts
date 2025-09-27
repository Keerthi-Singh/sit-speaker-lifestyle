// Gemini API integration for AI feedback and profile enrichment
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

export interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
    };
  }>;
}

export const geminiService = {
  async generateProposalFeedback(abstract: string, title: string): Promise<string> {
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    const prompt = `As an expert conference reviewer, please provide constructive feedback on this conference proposal:

Title: ${title}
Abstract: ${abstract}

Please provide feedback on:
1. Clarity and structure of the abstract
2. Technical depth and relevance
3. Potential audience interest
4. Suggestions for improvement
5. Overall assessment

Keep the feedback constructive and actionable, around 200-300 words.`;

    try {
      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data: GeminiResponse = await response.json();
      return data.candidates[0]?.content?.parts[0]?.text || 'No feedback available';
    } catch (error) {
      console.error('Error generating AI feedback:', error);
      throw new Error('Failed to generate AI feedback');
    }
  },

  async enrichProfile(linkedIn?: string, twitter?: string, bio?: string): Promise<string> {
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    const prompt = `Based on the following information, create a professional speaker profile summary (2-3 sentences):

${bio ? `Bio: ${bio}` : ''}
${linkedIn ? `LinkedIn: ${linkedIn}` : ''}
${twitter ? `Twitter: ${twitter}` : ''}

Create a concise, professional summary that highlights expertise and speaking potential. Focus on technical skills, experience, and what makes this person a valuable conference speaker.`;

    try {
      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data: GeminiResponse = await response.json();
      return data.candidates[0]?.content?.parts[0]?.text || 'No profile summary available';
    } catch (error) {
      console.error('Error enriching profile:', error);
      throw new Error('Failed to enrich profile');
    }
  }
};