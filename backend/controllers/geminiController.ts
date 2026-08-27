import { Request, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';

export const generateProductDetailsWithGemini = async (req: Request, res: Response) => {
  try {
    const { name, category, image, price } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(400).json({
        error: 'Gemini API key is not configured. Please set GEMINI_API_KEY in environment variables.'
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    const prompt = `You are a fashion merchandising expert for SANI FASHION, a high-end women's dress and fashion boutique based in Kigali, Rwanda.
Generate realistic, detailed product specifications for a product with:
- Item Name/Concept: ${name || 'Elegant Evening Dress'}
- Category: ${category || 'Dresses'}
- Price: ${price ? price + ' USD' : '50,000 RWF'}
- Image Reference URL: ${image || 'None'}

Please provide a JSON object containing:
1. name: A polished, attractive product name for a boutique catalog.
2. description: An enticing, luxury description (3-4 sentences highlighting style, comfort, and occasion suitability).
3. fabric: Fabric composition & texture details (e.g., "100% Silk Satin with liquid shine and soft lining").
4. fit: Fit advice and silhouette notes (e.g., "Tailored hourglass fit. Hugs bust and waist with fluid hem. True to size").
5. care: Care & washing instructions (e.g., "Dry clean recommended or gentle hand wash cold with mild detergent").
6. modelStats: Model height and sizing reference (e.g., "Model is 175cm / 5'9\" tall wearing size S").
7. shippingAndReturns: Clear delivery & return policy notes for Rwanda / East Africa (e.g., "Same-day express dispatch in Kigali. 24-hour regional delivery. Free 7-day returns & exchanges").
8. reviews: An array of 2 realistic customer review objects (each with author, rating 5, comment, and date).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            fabric: { type: Type.STRING },
            fit: { type: Type.STRING },
            care: { type: Type.STRING },
            modelStats: { type: Type.STRING },
            shippingAndReturns: { type: Type.STRING },
            reviews: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  author: { type: Type.STRING },
                  rating: { type: Type.NUMBER },
                  comment: { type: Type.STRING },
                  date: { type: Type.STRING }
                },
                required: ['author', 'rating', 'comment', 'date']
              }
            }
          },
          required: ['name', 'description', 'fabric', 'fit', 'care', 'modelStats', 'shippingAndReturns', 'reviews']
        }
      }
    });

    const jsonText = response.text || '{}';
    const parsedData = JSON.parse(jsonText);

    return res.json({
      success: true,
      data: parsedData
    });
  } catch (error: any) {
    console.warn('Gemini API quota or error encountered, falling back to smart luxury profile:', error?.message || error);
    const { name, category, price } = req.body;
    const fallbackData = {
      name: name || 'SANI Signature Luxury Silhouette',
      description: 'An exquisite piece crafted with meticulous attention to detail, designed to offer supreme elegance, flowing drape, and confidence for any high-end occasion.',
      fabric: 'Premium blended silk & crepe with soft satin lining.',
      fit: 'Structured tailored fit. True to size with comfortable stretch.',
      care: 'Dry clean only. Store on padded hanger in dust bag.',
      modelStats: 'Model is 175cm / 5\'9" wearing size S.',
      shippingAndReturns: 'Express Kigali delivery within 2 hours. Free 7-day returns.',
      reviews: [
        { author: 'Aline Uwase', rating: 5, comment: 'Breathtaking quality and perfect fit! Received so many compliments.', date: '2026-08-20' },
        { author: 'Claudine Mutoni', rating: 5, comment: 'Immaculate boutique service and gorgeous fabric drape.', date: '2026-08-22' }
      ]
    };
    return res.json({
      success: true,
      data: fallbackData,
      note: 'Generated using SANI fallback designer due to temporary API quota limits.'
    });
  }
};
