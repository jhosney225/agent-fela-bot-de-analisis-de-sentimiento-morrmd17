
```javascript
import Anthropic from "@anthropic-ai/sdk";

// Initialize Anthropic client
const client = new Anthropic();

// Sample financial news articles for sentiment analysis
const financialNews = [
  {
    id: 1,
    title: "Tech Giant Reports Record Quarterly Earnings",
    content:
      "The technology company announced a 45% increase in quarterly revenue, surpassing analyst expectations. Strong demand for cloud services drove the growth, with enterprise customers expanding their commitments. The company raised its full-year guidance, citing robust market conditions.",
  },
  {
    id: 2,
    title: "Banking Sector Faces Regulatory Challenges",
    content:
      "New regulatory guidelines could impact banking profits significantly. Financial institutions are struggling to adapt to stricter capital requirements. Industry analysts warn of potential market instability as compliance costs continue to rise.",
  },
  {
    id: 3,
    title: "Green Energy Stocks Rally on Government Support",
    content:
      "Renewable energy companies surged after new government incentives were announced. Solar and wind sectors showed exceptional growth with multiple new project announcements. Investors remain optimistic about the transition to clean energy.",
  },
  {
    id: 4,
    title: "Retail Sector Slowing Amid Consumer Uncertainty",
    content:
      "Retail chains reported declining same-store sales for the third consecutive quarter. Consumer spending has weakened as economic uncertainty persists. Analysts suggest a challenging outlook for the holiday season.",
  },
  {
    id: 5,
    title: "Pharmaceutical Breakthrough Drives Stock Surge",
    content:
      "A major pharma company announced successful Phase 3 trial results for a new drug treatment. The FDA approval timeline has been accelerated, with potential market launch within months. Industry experts predict significant revenue impact from this innovation.",
  },
];

// Function to analyze sentiment for a single article
async function analyzeSentiment(article) {
  const prompt = `Analyze the sentiment of the following financial news article and provide:
1. Overall sentiment (Positive, Negative, or Neutral)
2. Sentiment score (-1.0 to 1.0, where -1 is most negative, 0 is neutral, 1 is most positive)
3. Key sentiment drivers (list 2-3 factors influencing the sentiment)
4. Market impact assessment (potential impact on related stock sectors)

Article Title: ${article.title}
Article Content: ${article.content}

Respond in JSON format with keys: sentiment, sentiment_score, sentiment_drivers, market_impact`;

  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  // Extract the response text
  const responseText =
    message.content[0].type === "text" ? message.content[0].text : "";

  // Parse JSON response
  try {
    // Extract JSON from the response (Claude might include extra text)
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return {
      sentiment: "Unable to parse",
      sentiment_score: 0,
      sentiment_drivers: [],
      market_impact: "Analysis failed",
    };
  } catch (e) {
    console.error("Error parsing response:", e.message);
    return {
      sentiment: "Parse error",
      sentiment_score: 0,
      sentiment_drivers: [],
      market_impact: "Could not parse response",
    };
  }
}

// Function to generate portfolio recommendation based on analyzed sentiments
async function generatePortfolioRecommendation(analyses) {
  const sentimentSummary = analyses
    .map(
      (a, i) =>
        `Article ${i + 1} (${financialNews[i].title}): ${a.sentiment} (Score: ${a.sentiment_score})`
    )
    .join("\n");

  const prompt = `Based on the following sentiment analysis of financial news articles, provide an investment recommendation:

${sentimentSummary}

Provide:
1. Overall market sentiment assessment
2. Recommended portfolio actions (buy, hold, sell recommendations for different sectors)
3. Risk assessment
4. Key opportunities and threats

Keep the response concise and actionable for investors.`;

  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return message.content[0].type === "text" ? message.content[0].text : "";
}

// Main execution function
async function main() {
  console.log("=== Financial News Sentiment Analysis Bot ===\n");
  console.log(`Analyzing ${financialNews.length} financial news articles...\n`);

  const analyses = [];

  // Analyze each article
  for (const article of financialNews) {
    console.log(`Analyzing: "${article.title}"`);
    try {
      const analysis = await analyzeSentiment(article);
      analyses.push(analysis);

      console.log(`  Sentiment: ${analysis.sentiment}`);
      console.log(`  Score: ${analysis.sentiment_score}`);
      console.log(`  Drivers: ${analysis.sentiment_drivers.join(", ")}`);
      console.log(`  Market Impact: ${analysis.market_impact}`);
      console.log();
    } catch (error) {
      console.error(
        `  Error analyzing article: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  // Generate portfolio recommendation
  console.log("\n=== Portfolio Recommendation ===\n");
  try {
    const recommendation = await generatePortfolioRecommendation(analyses);
    console.log(recommendation);
  } catch (error) {
    console.error(
      `Error generating recommendation: ${error instanceof Error ? error.message : String(error)}`