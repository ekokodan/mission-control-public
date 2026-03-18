# Content Research Sync Endpoint

**Endpoint:** `POST https://YOUR_DEPLOYMENT.convex.site/sync`  
**Type:** `content-research.bulk`  
**Auth:** `Bearer <SYNC_SECRET>`

---

## Example Usage (cURL)

```bash
curl -X POST https://YOUR_DEPLOYMENT.convex.site/sync \
  -H "Authorization: Bearer mission-control-sync-2026" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "content-research.bulk",
    "data": {
      "items": [
        {
          "title": "French verb conjugation patterns students struggle with most",
          "summary": "Recent linguistic research shows that irregular -IR verbs cause 60% more errors than -ER verbs in beginner students. This could be a great hook for a YourBrand video.",
          "category": "french",
          "source": "EdWeek Research",
          "sourceUrl": "https://example.com/article",
          "hookSuggestion": "What if I told you that ONE verb pattern is responsible for most French mistakes?",
          "emotionalTrigger": "frustration → relief",
          "formatSuggestion": "short",
          "relevanceScore": 0.85,
          "cronJobName": "french-edu-research-scraper"
        },
        {
          "title": "New AI model beats GPT-4 on reasoning benchmarks",
          "summary": "DeepMind's latest model shows 23% improvement on mathematical reasoning tasks. Could position this as 'the AI breakthrough no one is talking about'.",
          "category": "ai",
          "source": "ArXiv",
          "sourceUrl": "https://arxiv.org/...",
          "hookSuggestion": "Everyone is obsessed with GPT-4, but this model just changed everything",
          "emotionalTrigger": "FOMO → curiosity",
          "formatSuggestion": "medium",
          "relevanceScore": 0.92,
          "cronJobName": "ai-news-aggregator"
        }
      ]
    }
  }'
```

---

## Response

**Success:**
```json
{
  "success": true,
  "inserted": 2,
  "skipped": 0
}
```

**Error (Unauthorized):**
```json
{
  "error": "Unauthorized"
}
```

**Error (Unknown Type):**
```json
{
  "error": "Unknown sync type: content-research.bulk"
}
```

---

## Field Definitions

| Field               | Type     | Required | Description                                           |
|---------------------|----------|----------|-------------------------------------------------------|
| `title`             | string   | ✅       | Research item title (used for deduplication)          |
| `summary`           | string   | ✅       | Brief summary of the research/trend/insight           |
| `category`          | string   | ✅       | Category (french, ai, neuroscience, education, other) |
| `source`            | string   | ✅       | Source name (e.g., "ArXiv", "EdWeek", "Twitter")      |
| `sourceUrl`         | string   | ❌       | URL to original source                                |
| `hookSuggestion`    | string   | ❌       | Suggested opening hook for content                    |
| `emotionalTrigger`  | string   | ❌       | Emotional arc (e.g., "frustration → relief")          |
| `formatSuggestion`  | string   | ❌       | Suggested format (short/medium/long)                  |
| `relevanceScore`    | number   | ❌       | 0.0–1.0 relevance score (used for sorting)            |
| `cronJobName`       | string   | ❌       | Name of cron job that created this item               |

---

## Deduplication Logic

The endpoint deduplicates by **normalized title** (lowercase, trimmed). If a research item with the same title already exists, it will be skipped.

**Example:**
- "French verb conjugation patterns students struggle with most"
- "french verb conjugation patterns students struggle with most  " (trailing spaces)
→ These are treated as duplicates.

---

## Recommended Cron Jobs

### 1. AI News Aggregator
**Schedule:** Every 6 hours  
**Sources:** ArXiv, HuggingFace, Twitter #AI  
**Category:** ai  
**Relevance scoring:** Track engagement metrics, recency, author credibility

### 2. French Education Research Scraper
**Schedule:** Daily at 9:00 AM  
**Sources:** EdWeek, ACTFL, FluentU blog, r/French  
**Category:** french  
**Relevance scoring:** Student pain points, common mistakes, trending topics

### 3. Neuroscience Paper Digest
**Schedule:** Weekly on Monday  
**Sources:** PubMed, BioRxiv, Nature Neuroscience  
**Category:** neuroscience  
**Relevance scoring:** Citation count, practical applications, accessibility

### 4. Teaching Methods Tracker
**Schedule:** Daily at 8:00 PM  
**Sources:** EdSurge, TeachThought, r/Teachers  
**Category:** education  
**Relevance scoring:** Novelty, evidence-based, scalability

---

## Example Cron Job (Moltbot)

```yaml
# In ~/.moltbot/config.yaml or via moltbot CLI
jobs:
  - id: ai-news-aggregator
    name: AI News Aggregator
    schedule: "0 */6 * * *"  # Every 6 hours
    model: anthropic/claude-sonnet-4
    payload:
      message: |
        Search for trending AI research and breakthroughs from the last 6 hours.
        Focus on: new models, reasoning improvements, open-source releases.
        
        For each finding, extract:
        - Title (clear, engaging)
        - Summary (2-3 sentences, what's the insight?)
        - Source + URL
        - Hook suggestion (opening line for a video/tweet)
        - Emotional trigger (what emotion does this evoke?)
        - Format suggestion (short/medium/long)
        - Relevance score (0.0–1.0, how interesting is this?)
        
        Then POST to https://YOUR_DEPLOYMENT.convex.site/sync with:
        {
          "type": "content-research.bulk",
          "data": {
            "items": [...]
          }
        }
        
        Use Bearer token: mission-control-sync-2026
```

---

## Testing

**Quick test:**
```bash
curl -X POST https://YOUR_DEPLOYMENT.convex.site/sync \
  -H "Authorization: Bearer mission-control-sync-2026" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "content-research.bulk",
    "data": {
      "items": [
        {
          "title": "Test research item",
          "summary": "This is a test",
          "category": "other",
          "source": "Manual Test",
          "relevanceScore": 0.5
        }
      ]
    }
  }'
```

Then check Mission Control → Content → Research Inbox for the new item.

---

**Last updated:** 2026-02-19
