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

            let audioUrl = null;

            // 1. Siputzx API - dan hodatama wada karana eka
            try {
                const { data } = await axios.get(`https://api.siputzx.my.id/api/d/ytmp3?url=${encodeURIComponent(video.url)}`, { timeout: 60000 });
                if (data?.data?.dl) audioUrl = data.data.dl;
                if (!audioUrl && data?.data?.download) audioUrl = data.data.download;
            } catch (e) { console.log('API 1 failed'); }

            // 2. Podda API - RIKA eke eka
            if (!audioUrl) {
                try {
                    const { data } = await axios.get(`https://podda-api.zone.id/ytmp3?url=${encodeURIComponent(video.url)}`, { timeout: 60000 });
                    if (data.status && data.result?.downloadUrl) audioUrl = data.result.downloadUrl;
                } catch (e) { console.log('API 2 failed'); }
            }

            // 3. David API
            if (!audioUrl) {
                try {
                    const { data } = await axios.get(`https://api.davidcyriltech.my.id/download/ytmp3?url=${encodeURIComponent(video.url)}`, { timeout: 60000 });
                    audioUrl = data?.result?.download_url || data?.result?.downloadUrl || data?.result?.url || null;
                } catch (e) { console.log('API 3 failed'); }
            }

            // 4. Vihanga API
            if (!audioUrl) {
                try {
                    const { data } = await axios.get(`https://api.vihangayt.asia/download/ytmp3?url=${encodeURIComponent(video.url)}`, { timeout: 60000 });
                    audioUrl = data?.data?.download || data?.result?.download_url || data?.url || null;
                } catch (e) { console.log('API 4 failed'); }
            }

            // 5. Akuari API
            if (!audioUrl) {
                try {
                    const { data } = await axios.get(`https://api.akuari.my.id/downloader/ytmp3?link=${encodeURIComponent(video.url)}`, { timeout: 60000 });
                    audioUrl = data?.respon?.url || data?.result?.url || null;
                } catch (e) { console.log('API 5 failed'); }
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
