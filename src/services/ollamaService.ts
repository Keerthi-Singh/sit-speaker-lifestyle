// Ollama AI integration for proposal enhancement
const OLLAMA_API_URL = 'http://localhost:11434/api/generate';
const MODEL_NAME = 'Keerthi_Singh/Mr_Bean';

export interface ProposalEnhancementRequest {
  title: string;
  abstract: string;
  tags: string[];
}

export interface ProposalEnhancementResponse {
  improvedTitle: string;
  improvedAbstract: string;
  extraTags: string[];
}

export interface OllamaResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
}

export const ollamaService = {
  async enhanceProposal(proposal: ProposalEnhancementRequest): Promise<ProposalEnhancementResponse> {
    const prompt = `You are an expert conference proposal enhancer. Please improve the following conference proposal by making it more compelling, professional, and likely to be accepted. Return your response in JSON format with the following structure:

{
  "improvedTitle": "Enhanced version of the title (max 100 characters)",
  "improvedAbstract": "Enhanced version of the abstract (max 500 words, more engaging and professional)",
  "extraTags": ["additional", "relevant", "tags", "to", "add"]
}

Original Proposal:
Title: ${proposal.title}
Abstract: ${proposal.abstract}
Current Tags: ${proposal.tags.join(', ')}

Guidelines:
- Make the title more compelling and specific
- Enhance the abstract with better structure, clearer value proposition, and stronger technical details
- Add 3-5 relevant technical tags that would help with discovery
- Keep the core message intact but make it more professional
- Focus on what attendees will learn and take away

Please provide only the JSON response without any additional text:`;

    try {
      const response = await fetch(OLLAMA_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: MODEL_NAME,
          prompt: prompt,
          stream: false
        })
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
      }

      const data: OllamaResponse = await response.json();
      
      // Parse the JSON response from the model
      try {
        const enhancement = JSON.parse(data.response.trim());
        
        // Validate the response structure
        if (!enhancement.improvedTitle || !enhancement.improvedAbstract || !Array.isArray(enhancement.extraTags)) {
          throw new Error('Invalid response structure from AI model');
        }
        
        return {
          improvedTitle: enhancement.improvedTitle,
          improvedAbstract: enhancement.improvedAbstract,
          extraTags: enhancement.extraTags
        };
      } catch (parseError) {
        console.error('Error parsing AI response:', parseError);
        throw new Error('Failed to parse AI enhancement response');
      }
    } catch (error) {
      console.error('Error enhancing proposal with Ollama:', error);
      
      // Fallback enhancement if AI fails
      return {
        improvedTitle: `${proposal.title} - Enhanced Edition`,
        improvedAbstract: `${proposal.abstract}\n\nThis enhanced version provides deeper insights and practical takeaways for conference attendees.`,
        extraTags: ['enhanced', 'practical', 'insights']
      };
    }
  },

  async checkConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${OLLAMA_API_URL.replace('/api/generate', '/api/tags')}`, {
        method: 'GET',
      });
      return response.ok;
    } catch (error) {
      console.warn('Ollama connection check failed:', error);
      return false;
    }
  }
};
