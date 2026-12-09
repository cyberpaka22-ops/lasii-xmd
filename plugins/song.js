const axios = require('axios');
const yts = require('yt-search');
const ytdl = require('@distube/ytdl-core');
const config = require('../config');

module.exports = {
    name: 'song',
    description: 'Download YouTube Songs - Scraper',
    category: 'downloaders',
    alias: ['play', 'music'],

    async execute(sock, msg, args, text, ctx = {}) {
        const chatId = msg.key.remoteJid;
        const q = args.join(" ").trim();

        if (!q) return sock.sendMessage(chatId, { text: `❌ Please provide a song name.\n\nExample: .song mulawe` }, { quoted: msg });

        try {
            await sock.sendMessage(chatId, { react: { text: '🎧', key: msg.key } }).catch(() => {});
            await sock.sendMessage(chatId, { text: `🔎 Searching song...` }, { quoted: msg });

            const search = await yts(q);
            const video = search.videos[0];
            if (!video) return sock.sendMessage(chatId, { text: `❌ Song not found.` }, { quoted: msg });

            // Scraper eken kelinma YouTube eken audio URL eka gannawa
            const info = await ytdl.getInfo(video.url);
            const format = ytdl.chooseFormat(info.formats, { quality: 'highestaudio', filter: 'audioonly' });
            if (!format || !format.url) return sock.sendMessage(chatId, { text: `❌ Audio download failed. Try again.` }, { quoted: msg });

            const caption = `*🎵 ᴛɪᴛʟᴇ :* ${video.title}\n*⏱️ ᴅᴜʀᴀᴛɪᴏɴ :* ${video.timestamp}\n*👤 ᴄʜᴀɴɴᴇʟ :* ${video.author.name}\n*👁️ ᴠɪᴇᴡꜱ :* ${video.views}\n\n> ${config.BOT_FOOTER}`;

            await sock.sendMessage(chatId, { image: { url: video.thumbnail }, caption: caption }, { quoted: msg });

            // Audio eka buffer ekak widiyata download karala send karanawa
            const audioRes = await axios.get(format.url, {
                responseType: 'arraybuffer',
                timeout: 120000,
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });

            await sock.sendMessage(chatId, {
                audio: Buffer.from(audioRes.data),
                mimetype: "audio/mpeg",
                fileName: `${video.title}.mp3`
            }, { quoted: msg });

        } catch (e) {
            console.log("Song Error:", e);
            sock.sendMessage(chatId, { text: `❌ Error: ${e.message}` }, { quoted: msg });
        }
    }
};
