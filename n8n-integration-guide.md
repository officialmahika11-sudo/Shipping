# n8n Integration Guide — Laxmi Group Business Suite

## Overview
Connect n8n to automate data entry, send reminders, and generate monthly digests.

## Prerequisites
- n8n Cloud (n8n.io) or self-hosted instance
- Supabase service role key (from Project Settings → API)
- WhatsApp Business API or Telegram Bot Token
- Claude API key (from console.anthropic.com)

---

## Workflow 1: WhatsApp/Telegram → AI Parsing → Supabase

### Flow
```
Telegram Trigger → Claude AI Parse → Validate → Supabase Insert → Reply Confirmation
```

### n8n Steps
1. **Telegram Trigger** (or WhatsApp via Twilio)
   - Set webhook to receive messages from accountant
   - Filter by chat_id to only accept from authorized users

2. **Claude AI Node** (HTTP Request)
   ```json
   POST https://api.anthropic.com/v1/messages
   Headers: x-api-key: YOUR_KEY, anthropic-version: 2023-06-01
   Body:
   {
     "model": "claude-sonnet-4-6",
     "max_tokens": 500,
     "messages": [{
       "role": "user",
       "content": "Parse this business data message and return JSON: {{$json.message.text}}\n\nReturn format: {business_id, field, value, month, year}"
     }]
   }
   ```

3. **Supabase Node** — upsert to monthly_data

4. **Telegram Reply** — confirm what was saved

### Example Messages Accountant Can Send
- "weavetech revenue 450000 june 2026"
- "donzel net profit 85000"
- "fashion gross revenue 320000 returns 45 orders"

---

## Workflow 2: Monthly Reminder (5th of Every Month)

### Cron Schedule
```
0 9 5 * * (9am on 5th of every month)
```

### Flow
1. **Cron Trigger** — fires on 5th
2. **Supabase Query** — check which businesses have no data for current month
3. **Filter** — only businesses with missing data
4. **Telegram/WhatsApp Send** — notify the relevant accountant

### Supabase Query
```sql
SELECT b.id, b.name
FROM businesses b
LEFT JOIN monthly_data md 
  ON md.business_id = b.id 
  AND md.month = EXTRACT(MONTH FROM NOW())
  AND md.year = EXTRACT(YEAR FROM NOW())
WHERE md.id IS NULL AND b.active = true
```

---

## Workflow 3: Month-End Owner Digest (1st of Month, 9am)

### Flow
1. **Cron Trigger** — 1st of each month
2. **Supabase Query** — fetch all businesses last month totals
3. **Claude AI** — format into readable digest
4. **WhatsApp/Email** — send to owner

### Claude Prompt for Digest
```
Format this business data as a concise WhatsApp message for the owner:
{{$json.businessData}}

Include: each business name, revenue vs target (% hit), net profit, status (🟢/🟡🔴).
Keep it under 20 lines. Start with "Laxmi Group — [Month] Report"
```

---

## Workflow 4: China Invoice OCR

### Flow
1. **Telegram Trigger** — receives photo
2. **Download Image** — save to temp
3. **Claude Vision API** — extract invoice data
4. **Supabase Insert** — create china_purchases record

### Claude Vision Prompt
```
Extract from this China supplier invoice:
- supplier_name
- product
- qty
- usd_paid
- freight_usd (convert to INR at current rate)
- customs_inr

Return as JSON only, no explanation.
```

---

## Supabase Webhook Setup (for real-time n8n triggers)

1. Go to Supabase Dashboard → Database → Webhooks
2. Create webhook for `monthly_data` table on INSERT
3. Point to your n8n webhook URL
4. n8n can then trigger dashboards refresh or send notifications

---

## Environment Variables Needed in n8n

| Variable | Value |
|---|---|
| SUPABASE_URL | Your project URL |
| SUPABASE_SERVICE_KEY | From Project Settings → API (service role) |
| CLAUDE_API_KEY | From console.anthropic.com |
| TELEGRAM_BOT_TOKEN | From @BotFather |
| OWNER_TELEGRAM_ID | Owner's Telegram chat ID |

---

## Monthly Cost Estimate (n8n Cloud Starter)
- n8n Cloud Starter: ~$20/month
- Claude API: ~$5-15/month (depends on usage)
- Telegram Bot API: Free
- WhatsApp Business API (Twilio): ~$10/month + per message
- **Total: ~$35-45/month** for full automation layer
