// File: api/mood.js
export default async function handler(req, res) {
  // Set Cache biar ringan tapi tetap update cepat (tiap 15 detik)
  res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate');

  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHANNEL_ID = process.env.TELEGRAM_CHANNEL_ID; // Contoh: @azkamood atau -100123456789

  // Fallback teks default kalau belum ada pesan baru
  const defaultMood = {
    text: "Tetap fokus bangun karya pelan-pelan. Konsistensi kecil hari ini bakal jadi hasil besar nanti.",
    date: "Hari ini"
  };

  if (!BOT_TOKEN || !CHANNEL_ID) {
    return res.status(200).json(defaultMood);
  }

  try {
    // Ambil update terbaru dari bot (khusus channel_post)
    const response = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?allowed_updates=["channel_post"]&limit=20`
    );
    const data = await response.json();

    if (data.ok && data.result.length > 0) {
      // Filter hanya pesan dari Channel lo dan ambil yang paling terakhir
      const channelPosts = data.result.filter(
        (item) =>
          item.channel_post &&
          (String(item.channel_post.chat.id) === String(CHANNEL_ID) ||
            `@${item.channel_post.chat.username}` === CHANNEL_ID) &&
          item.channel_post.text
      );

      if (channelPosts.length > 0) {
        const latest = channelPosts[channelPosts.length - 1].channel_post;
        const postDate = new Date(latest.date * 1000).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });

        return res.status(200).json({
          text: latest.text,
          date: postDate
        });
      }
    }

    return res.status(200).json(defaultMood);
  } catch (error) {
    return res.status(200).json(defaultMood);
  }
}
