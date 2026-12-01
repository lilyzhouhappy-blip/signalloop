// A content channel is the platform family. Individual account connectors may
// have several variants (for example personal and business TikTok).
export const signalChannelNames = [
  'Instagram', 'YouTube', 'X', 'LinkedIn', 'Xiaohongshu', 'Douyin',
  'Facebook', 'Threads', 'TikTok', 'Pinterest', 'Reddit', 'Bluesky',
  'Mastodon', 'Telegram', 'Discord', 'Slack', 'Twitch', 'Kick',
  'Medium', 'Dev.to', 'Hashnode', 'WordPress', 'Tumblr', 'Google Business',
  'Dribbble', 'Lemmy', 'Farcaster', 'Nostr', 'VK', 'Listmonk',
  'Moltbook', 'Skool', 'Whop', 'MeWe', 'WeChat Official Accounts',
  'WeChat Channels', 'Kuaishou', 'Bilibili', 'Weibo', 'LINE',
  'Snapchat', 'WhatsApp Channels', 'Vimeo', 'Substack',
] as const;

export const signalChannelProviders: Record<string, readonly string[]> = {
  Instagram: ['instagram', 'instagram-standalone'], YouTube: ['youtube'],
  X: ['x'], LinkedIn: ['linkedin', 'linkedin-page'],
  Xiaohongshu: [], Douyin: [], Facebook: ['facebook'], Threads: ['threads'],
  TikTok: ['tiktok', 'tiktok-business'], Pinterest: ['pinterest'],
  Reddit: ['reddit'], Bluesky: ['bluesky'], Mastodon: ['mastodon', 'mastodon-custom'],
  Telegram: ['telegram'], Discord: ['discord'], Slack: ['slack'],
  Twitch: ['twitch'], Kick: ['kick'], Medium: ['medium'], 'Dev.to': ['devto'],
  Hashnode: ['hashnode'], WordPress: ['wordpress'], Tumblr: ['tumblr'],
  'Google Business': ['gmb'], Dribbble: ['dribbble'], Lemmy: ['lemmy'],
  Farcaster: ['wrapcast'], Nostr: ['nostr'], VK: ['vk'],
  Listmonk: ['listmonk'], Moltbook: ['moltbook'], Skool: ['skool'],
  Whop: ['whop'], MeWe: ['mewe'], 'WeChat Official Accounts': [],
  'WeChat Channels': [], Kuaishou: [], Bilibili: [], Weibo: [], LINE: [],
  Snapchat: [], 'WhatsApp Channels': [], Vimeo: [], Substack: [],
};
