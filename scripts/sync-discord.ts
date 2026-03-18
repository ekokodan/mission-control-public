#!/usr/bin/env npx tsx

/**
 * Discord Activity Sync Script
 * Syncs recent Discord messages to Mission Control Convex backend
 *
 * Usage:
 *   npx tsx scripts/sync-discord.ts
 *   npx tsx scripts/sync-discord.ts --channel 1234567890
 *   npx tsx scripts/sync-discord.ts --limit 50
 */

const CONVEX_URL = process.env.CONVEX_URL || "https://thankful-swan-918.convex.cloud";
const SYNC_SECRET = process.env.SYNC_SECRET || "mission-control-sync-2026";

// Known channels to sync (add more as needed)
const CHANNELS_TO_SYNC = [
  { id: "1467244964386963686", name: "flow-project", guildName: "Daniel's Server" },
  { id: "1466318174084509776", name: "general", guildName: "Daniel's Server" },
  // Add more channels here
];

// Moltbot user ID (to identify agent messages)
const MOLTBOT_USER_ID = "YOUR_BOT_USER_ID";

interface DiscordMessage {
  id: string;
  channelId: string;
  channelName: string;
  channelType: string;
  guildId?: string;
  guildName?: string;
  authorId: string;
  authorName: string;
  isBot: boolean;
  isAgent: boolean;
  agentSessionKey?: string;
  content: string;
  hasAttachments: boolean;
  replyToId?: string;
  createdAt: number;
}

async function syncToConvex(type: string, data: any): Promise<void> {
  const response = await fetch(`${CONVEX_URL}/sync`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SYNC_SECRET}`,
    },
    body: JSON.stringify({ type, data }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Sync failed: ${response.status} - ${error}`);
  }
}

async function fetchDiscordMessages(channelId: string, limit: number = 20): Promise<any[]> {
  // This would use Moltbot's message:read action
  // For now, we'll use a placeholder that should be called from Moltbot
  console.log(`Fetching ${limit} messages from channel ${channelId}...`);

  // In practice, this script would be called by Moltbot which has Discord access
  // The script receives messages as stdin JSON or via environment
  return [];
}

async function main() {
  const args = process.argv.slice(2);
  const channelArg = args.find((a) => a.startsWith("--channel="));
  const limitArg = args.find((a) => a.startsWith("--limit="));

  const specificChannel = channelArg?.split("=")[1];
  const limit = parseInt(limitArg?.split("=")[1] || "20");

  console.log("🔄 Discord Activity Sync");
  console.log(`   Convex URL: ${CONVEX_URL}`);
  console.log(`   Limit: ${limit}`);

  // If receiving messages via stdin (from Moltbot)
  if (!process.stdin.isTTY) {
    let inputData = "";
    for await (const chunk of process.stdin) {
      inputData += chunk;
    }

    if (inputData.trim()) {
      try {
        const messages: DiscordMessage[] = JSON.parse(inputData);
        console.log(`   Received ${messages.length} messages from stdin`);

        await syncToConvex("discord.bulk", { messages });
        console.log("✅ Synced to Convex");
      } catch (e) {
        console.error("❌ Failed to parse stdin:", e);
        process.exit(1);
      }
    }
    return;
  }

  // Interactive mode - list what would be synced
  console.log("\n📋 Channels configured for sync:");
  for (const ch of CHANNELS_TO_SYNC) {
    console.log(`   - #${ch.name} (${ch.id}) in ${ch.guildName}`);
  }

  console.log("\n💡 To sync messages, pipe JSON from Moltbot:");
  console.log('   moltbot message read --channel <id> --limit 20 --json | npx tsx scripts/sync-discord.ts');
  console.log("\n   Or use the sync-discord.sh wrapper script.");
}

main().catch(console.error);
