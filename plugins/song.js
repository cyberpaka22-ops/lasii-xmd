const axios = require('axios');
const yts = require('yt-search');
const config = require('../config');

function forwardContext() {
    const contextInfo = { forwardingScore: 999, isForwarded: true };
    if (config.NEWSLETTER_JID) {
        contextInfo.forwardedNewsletterMessageInfo = {
            newsletterJid: config.NEWSLETTER_JID,
            newsletterName: config.BOT_NAME,
            serverMessageId: 1
        };
    }
    return contextInfo;
}

module.exports = {
    name: 'song',
    description: 'Download YouTube Songs - Direct Send',
    category: 'downloaders',
    alias: ['play', 'music'],

    async execute(sock, msg, args, text, ctx = {}) {
        const chatId = msg.key.remoteJid;
        const prefix = ctx.prefix || config.PREFIX || '.';
        const q = args.join(" ").trim();

        try { await sock.sendMessage(chatId, { react: { text: '🎀', key: msg.key } }); } catch (e) {}

        if (!q) {
            return sock.sendMessage(chatId, {
                text: `╭─── 🎀 𝐐𝐔𝐄𝐄𝐍 𝐋𝐀𝐒𝐈 🎀 ───╮\n│\n│ 🐼 ᴏᴏᴘꜱ ʙᴀʙʏʏ... 💋\n│ ꜱᴏɴɢ ᴇᴋᴀᴋ ᴋɪʏᴀɴɴᴀᴋᴏ 🥺👉👈\n│\n│ 💍 *ᴜꜱᴀɢᴇ:*\n│ ${prefix}song <song name>\n│\n│ ✨ ᴇx: ${prefix}song mulawe\n│\n╰─── 💋 ʟᴏᴠᴇ, ʟᴀꜱɪ 💋 ───╯\n\n> ${config.BOT_FOOTER}`,
                contextInfo: forwardContext()
            }, { quoted: msg });
        }

        try {
            await sock.sendMessage(chatId, {
                text: `🎀 *ʜᴏʏᴀɴᴀᴡᴀ ʙᴀʙʏ...* 🐼💋\n\n🎵 *${q}*\n\n⏳ ᴘᴏᴅᴅᴀᴋ ɪɴɴᴀᴋᴏ... 💍`,
                contextInfo: forwardContext()
            }, { quoted: msg });

            const search = await yts(q);
            const video = search.videos[0];
            if (!video) {
                return sock.sendMessage(chatId, {
                    text: `🐼 ᴀʏʏᴏᴏ... ᴍᴇᴋᴀ ʜᴏʏᴀɢᴀɴɴᴀ ʙᴀʜᴀɴᴇ 🥺💔\n\n🎀 ᴛʜᴀᴡᴀ ᴘᴀʀᴀᴋ ᴛʀʏ ᴋᴀʀᴀɴɴᴀᴋᴏ ʙᴀʙʏ 💋\n\n> ${config.BOT_FOOTER}`,
                    contextInfo: forwardContext()
                }, { quoted: msg });
            }

            // RIKA eke podda API eka - meka thamai hodama wada karanne
            const api = `https://podda-api.zone.id/ytmp3?url=${encodeURIComponent(video.url)}`;
            const { data } = await axios.get(api, { timeout: 60000 });

            if (!data.status || !data.result?.downloadUrl) {
                return sock.sendMessage(chatId, {
                    text: `🐼 ᴀʏʏᴏᴏ ᴅᴏᴡɴʟᴏᴀᴅ ᴋᴀʀᴀɢᴀɴɴᴀ ʙᴀʜᴀ ʙᴀʙʏ 🥺💔\n\n💍 ᴛʜᴀᴡᴀ ᴘᴀʀᴀᴋ ᴛʀʏ ᴋᴀʀᴀɴɴᴀᴋᴏ 💋\n\n> ${config.BOT_FOOTER}`,
                    contextInfo: forwardContext()
                }, { quoted: msg });
            }

            const audioUrl = data.result.downloadUrl;

            const caption = `╭─── 🎀 𝐐𝐔𝐄𝐄𝐍 𝐋𝐀𝐒𝐈 🎀 ───╮\n│\n│ 🐼 *ᴛɪᴛʟᴇ:* ${video.title}\n│ ⏰ *ᴅᴜʀᴀᴛɪᴏɴ:* ${video.timestamp}\n│ 🎤 *ᴄʜᴀɴɴᴇʟ:* ${video.author.name}\n│ 👁️ *ᴠɪᴇᴡꜱ:* ${video.views}\n│\n│ 💍 ʜᴇʀᴇ ɪꜱ ʏᴏᴜʀ ꜱᴏɴɢ ʙᴀʙʏ 💋\n│\n╰─── 💋 ʟᴏᴠᴇ, ʟᴀꜱɪ 💋 ───╯\n\n> ${config.BOT_FOOTER}`;

            // 1. Image + caption eka
            await sock.sendMessage(chatId, {
                image: { url: video.thumbnail },
                caption: caption,
                contextInfo: forwardContext()
            }, { quoted: msg });

            // 2. Kelinma song eka - link na!
            await sock.sendMessage(chatId, {
                audio: { url: audioUrl },
                mimetype: "audio/mpeg",
                fileName: `${video.title}.mp3`,
                contextInfo: forwardContext()
            }, { quoted: msg });

        } catch (e) {
            console.log("Song Error:", e);
            sock.sendMessage(chatId, {
                text: `🐼 ᴀʏʏᴏᴏ ᴇʀʀᴏʀ ᴇᴋᴀᴋ ᴀᴀᴡᴀ ʙᴀʙʏ 🥺💔\n\n💍 ${e.message}\n\n> ${config.BOT_FOOTER}`,
                contextInfo: forwardContext()
            }, { quoted: msg });
        }
    }
};
