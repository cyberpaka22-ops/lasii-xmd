const axios = require('axios');
const yts = require('yt-search');
const config = require('../config');

module.exports = {
    name: 'song',
    description: 'Download YouTube Songs',
    category: 'downloaders',
    alias: ['play', 'music'],

    async execute(sock, msg, args, text, ctx = {}) {
        const chatId = msg.key.remoteJid;
        const q = args.join(" ").trim();

        if (!q) {
            return sock.sendMessage(chatId, { text: `❌ Please provide a song name.\n\nExample: .song mulawe` }, { quoted: msg });
        }

        try {
            await sock.sendMessage(chatId, { react: { text: '🎧', key: msg.key } }).catch(() => {});
            await sock.sendMessage(chatId, { text: `🔎 Searching song...` }, { quoted: msg });

            const search = await yts(q);
            const video = search.videos[0];
            if (!video) return sock.sendMessage(chatId, { text: `❌ Song not found.` }, { quoted: msg });

            await sock.sendMessage(chatId, { text: `⬇️ Downloading...` }, { quoted: msg });

            // ── API tika - ekak fail unoth anika try wenawa ── //
            let audioUrl = null;

            // 1. Podda API - RIKA eke eka
            try {
                const { data } = await axios.get(`https://podda-api.zone.id/ytmp3?url=${encodeURIComponent(video.url)}`, { timeout: 60000 });
                if (data.status && data.result?.downloadUrl) audioUrl = data.result.downloadUrl;
            } catch (e) { console.log('Podda failed'); }

            // 2. David API
            if (!audioUrl) {
                try {
                    const { data } = await axios.get(`https://api.davidcyriltech.my.id/download/ytmp3?url=${encodeURIComponent(video.url)}`, { timeout: 60000 });
                    audioUrl = data?.result?.download_url || data?.result?.downloadUrl || data?.result?.url || null;
                } catch (e) { console.log('David failed'); }
            }

            // 3. Vihanga API
            if (!audioUrl) {
                try {
                    const { data } = await axios.get(`https://api.vihangayt.asia/download/ytmp3?url=${encodeURIComponent(video.url)}`, { timeout: 60000 });
                    audioUrl = data?.data?.download || data?.result?.download_url || data?.url || null;
                } catch (e) { console.log('Vihanga failed'); }
            }

            if (!audioUrl) {
                return sock.sendMessage(chatId, { text: `❌ Audio download failed. Try again.` }, { quoted: msg });
            }

            const caption = `*🎵 ᴛɪᴛʟᴇ :* ${video.title}\n*⏱️ ᴅᴜʀᴀᴛɪᴏɴ :* ${video.timestamp}\n*👤 ᴄʜᴀɴɴᴇʟ :* ${video.author.name}\n*👁️ ᴠɪᴇᴡꜱ :* ${video.views}\n\n> ${config.BOT_FOOTER}`;

            await sock.sendMessage(chatId, {
                image: { url: video.thumbnail },
                caption: caption
            }, { quoted: msg });

            await sock.sendMessage(chatId, {
                audio: { url: audioUrl },
                mimetype: "audio/mpeg"
            }, { quoted: msg });

        } catch (e) {
            console.log("Song Error:", e);
            sock.sendMessage(chatId, { text: `❌ Error: ${e.message}` }, { quoted: msg });
        }
    }
};
