/*  

  Made By Lenwy
  Base : Lenwy
  WhatsApp : wa.me/6283829814737
  Telegram : t.me/ilenwy
  Youtube : @Lenwy

  Channel : https://whatsapp.com/channel/0029VaGdzBSGZNCmoTgN2K0u

  Copy Code?, Recode?, Rename?, Reupload?, Reseller? Taruh Credit Ya :D

  Mohon Untuk Tidak Menghapus Watermark Di Dalam Kode Ini

*/

// Import Module
require('./len')
require('./database/Menu/LenwyMenu')
const fs = require('fs');
const axios = require('axios');
const translate = require("google-translate-api-x");

// Import Scrape
const Ai4Chat = require('./scrape/Ai4Chat');
const tiktok2 = require('./scrape/Tiktok');

module.exports = async (lenwy, m) => {
    const msg = m.messages[0];
    if (!msg.message) return;

    const body = msg.message.conversation || msg.message.extendedTextMessage?.text || "";
    const sender = msg.key.remoteJid;
    const pushname = msg.pushName || "Lenwy";
    const args = body.slice(1).trim().split(" ");
    const command = args.shift().toLowerCase();
    const q = args.join(" ");

    if (!body.startsWith(prefix)) return;

    const lenwyreply = (teks) => lenwy.sendMessage(sender, { text: teks }, { quoted: msg });
    const isGroup = sender.endsWith('@g.us');
    
    // Fix: Pengecekan Owner Bot (bukan admin grup)
    const senderNumber = msg.key.participant || msg.key.remoteJid;
    const isOwner = admin.includes(senderNumber);
    
    // Variabel untuk admin grup (akan diisi jika di grup)
    let isGroupAdmin = false;
    let groupMetadata = null;
    let groupAdmins = [];
    let participants = [];
    
    // Jika di grup, ambil info admin
    if (isGroup) {
        try {
            groupMetadata = await lenwy.groupMetadata(sender);
            participants = groupMetadata.participants;
            groupAdmins = participants.filter(p => p.admin !== null);
            
            // Cek apakah sender adalah admin grup
            const userInfo = participants.find(p => p.id === senderNumber);
            isGroupAdmin = userInfo?.admin === 'admin' || userInfo?.admin === 'superadmin';
        } catch (e) {
            console.log("Error getting group metadata:", e);
        }
    }
    
    const menuImage = fs.readFileSync(image);

switch (command) {

// Menu
case "menu": {
    await lenwy.sendMessage(sender,
        {
            image: menuImage,
            caption: lenwymenu,
            mentions: [sender]
        },
    { quoted: msg }
    )
}
break

// Hanya Owner Bot
case "owner": {
    if (!isOwner) return lenwyreply("⚠ *Perintah ini hanya untuk owner bot!*");
    lenwyreply("🎁 *Kamu adalah Owner Bot*");
}
break

// Hanya Admin Grup
case "admin": {
    if (!isGroup) return lenwyreply(mess.group);
    if (!isGroupAdmin) return lenwyreply("⚠ *Kamu bukan admin grup!*");
    lenwyreply("🎁 *Kamu adalah Admin Grup*");
}
break

// Hanya Group
case "group": {
    if (!isGroup) return lenwyreply(mess.group);
    lenwyreply("🎁 *Kamu Sedang Berada Di Dalam Grup*");
}
break

// Tag All - Fitur Baru
case "tagall": {
    if (!isGroup) return lenwyreply("❌ *Fitur ini hanya bisa di grup!*");
    if (!isGroupAdmin && !isOwner) return lenwyreply("❌ *Hanya admin grup yang bisa menggunakan fitur ini!*");
    
    try {
        let teks = "*📢 TAG ALL MEMBERS*\n";
        teks += `*Dipanggil oleh:* @${senderNumber.split('@')[0]}\n`;
        if (q) teks += `*Pesan:* ${q}\n`;
        teks += `\n*👥 Total: ${participants.length} Members*\n\n`;
        
        // List semua member
        for (let member of participants) {
            teks += `├ @${member.id.split('@')[0]}\n`;
        }
        
        // Kirim pesan dengan mention
        await lenwy.sendMessage(
            sender,
            {
                text: teks,
                mentions: participants.map(p => p.id)
            },
            { quoted: msg }
        );
        
    } catch (error) {
        console.error("Error TagAll:", error);
        lenwyreply("⚠️ Terjadi kesalahan saat tag all");
    }
}
break;

// Hidetag - Tag tanpa list nama
case "hidetag": {
    if (!isGroup) return lenwyreply("❌ *Fitur ini hanya bisa di grup!*");
    if (!isGroupAdmin && !isOwner) return lenwyreply("❌ *Hanya admin grup yang bisa menggunakan fitur ini!*");
    
    if (!q) return lenwyreply("📝 *Masukkan pesan!*\n*Contoh:* !hidetag Info penting");
    
    try {
        await lenwy.sendMessage(
            sender,
            {
                text: q,
                mentions: participants.map(p => p.id)
            },
            { quoted: msg }
        );
    } catch (error) {
        console.error("Error Hidetag:", error);
        lenwyreply("⚠️ Terjadi kesalahan");
    }
}
break;

// Info Grup
case "infogrup":
case "infogroup": {
    if (!isGroup) return lenwyreply(mess.group);
    
    try {
        const metadata = await lenwy.groupMetadata(sender);
        let teks = `*📊 INFO GRUP*\n\n`;
        teks += `*Nama:* ${metadata.subject}\n`;
        teks += `*ID:* ${metadata.id}\n`;
        teks += `*Dibuat:* ${new Date(metadata.creation * 1000).toLocaleString('id-ID')}\n`;
        teks += `*Owner:* @${metadata.owner ? metadata.owner.split('@')[0] : 'Tidak diketahui'}\n`;
        teks += `*Total Member:* ${metadata.participants.length}\n`;
        teks += `*Total Admin:* ${groupAdmins.length}\n`;
        teks += `*Deskripsi:*\n${metadata.desc || 'Tidak ada deskripsi'}\n`;
        
        await lenwy.sendMessage(
            sender,
            {
                text: teks,
                mentions: metadata.owner ? [metadata.owner] : []
            },
            { quoted: msg }
        );
    } catch (error) {
        console.error("Error Info Grup:", error);
        lenwyreply("⚠️ Gagal mendapatkan info grup");
    }
}
break;

// List Admin
case "listadmin": {
    if (!isGroup) return lenwyreply(mess.group);
    
    try {
        let teks = `*👮‍♂️ LIST ADMIN GRUP*\n\n`;
        for (let admin of groupAdmins) {
            teks += `├ @${admin.id.split('@')[0]}\n`;
        }
        
        await lenwy.sendMessage(
            sender,
            {
                text: teks,
                mentions: groupAdmins.map(a => a.id)
            },
            { quoted: msg }
        );
    } catch (error) {
        console.error("Error List Admin:", error);
        lenwyreply("⚠️ Gagal mendapatkan list admin");
    }
}
break;

// AI Chat
case "ai": {
    if (!q) return lenwyreply("☘️ *Contoh:* !ai Apa itu JavaScript?");
        lenwyreply(mess.wait);
    try {
        const lenai = await Ai4Chat(q);
            await lenwyreply(`*Lenwy AI*\n\n${lenai}`);
                } catch (error) {
            console.error("Error:", error);
        lenwyreply(mess.error);
    }
}
break;

case "ttdl": {
    if (!q) return lenwyreply("⚠ *Mana Link Tiktoknya?*");
        lenwyreply(mess.wait);
    try {
        const result = await tiktok2(q); // Panggil Fungsi Scraper

            // Kirim Video
            await lenwy.sendMessage(
                sender,
                    {
                        video: { url: result.no_watermark },
                        caption: `*🎁 Lenwy Tiktok Downloader*`
                    },
                { quoted: msg }
            );

        } catch (error) {
            console.error("Error TikTok DL:", error);
        lenwyreply(mess.error);
    }
}
break;

case "igdl": {
    if (!q) return lenwyreply("⚠ *Mana Link Instagramnya?*");
    try {
        lenwyreply(mess.wait);

        // Panggil API Velyn
        const apiUrl = `https://www.velyn.biz.id/api/downloader/instagram?url=${encodeURIComponent(q)}`;
        const response = await axios.get(apiUrl);

        if (!response.data.status || !response.data.data.url[0]) {
            throw new Error("Link tidak valid atau API error");
        }

        const data = response.data.data;
        const mediaUrl = data.url[0];
        const metadata = data.metadata;

        // Kirim Media
        if (metadata.isVideo) {
            await lenwy.sendMessage(
                sender,
                    {
                        video: { url: mediaUrl },
                        caption: `*Instagram Reel*\n\n` +
                            `*Username :* ${metadata.username}\n` +
                            `*Likes :* ${metadata.like.toLocaleString()}\n` +
                            `*Comments :* ${metadata.comment.toLocaleString()}\n\n` +
                            `*Caption :* ${metadata.caption || '-'}\n\n` +
                            `*Source :* ${q}`
                    },
                    { quoted: msg }
                );
        } else {
            await lenwy.sendMessage(
                sender,
                    {
                        image: { url: mediaUrl },
                        caption: `*Instagram Post*\n\n` +
                            `*Username :* ${metadata.username}\n` +
                            `*Likes :* ${metadata.like.toLocaleString()}\n\n` +
                            `*Caption :* ${metadata.caption || '-'}`
                    },
                    { quoted: msg }
                );
            }

        } catch (error) {
            console.error("Error Instagram DL:", error);
        lenwyreply(mess.error);
    }
}
break;

// Game Tebak Angka
case "tebakangka": {
    const target = Math.floor(Math.random() * 100);
        lenwy.tebakGame = { target, sender };
    lenwyreply("*Tebak Angka 1 - 100*\n*Ketik !tebak [Angka]*");
}
break;

case "tebak": {
    if (!lenwy.tebakGame || lenwy.tebakGame.sender !== sender) return;
        const guess = parseInt(args[0]);
    if (isNaN(guess)) return lenwyreply("❌ *Masukkan Angka!*");

    if (guess === lenwy.tebakGame.target) {
        lenwyreply(`🎉 *Tebakkan Kamu Benar!*`);
            delete lenwy.tebakGame;
        } else {
            lenwyreply(guess > lenwy.tebakGame.target ? "*Terlalu Tinggi!*" : "*Terlalu rendah!*");
    }
}
break;

case "quote": {
  try {
    const res = await axios.get("https://zenquotes.io/api/random");
    const { q: enQuote, a: author } = res.data[0];

    // translate ke Indonesia
    const translated = await translate(enQuote, { to: "id" });

    lenwyreply(`*Quote Hari Ini:*\n\n_"${translated.text}"_\n\n— ${author}`);
  } catch (e) {
    console.error("Error ZenQuotes:", e);
    lenwyreply("⚠️ Gagal mengambil atau menerjemahkan quote");
  }
}
break;

        default: { lenwyreply(mess.default) }
    }
}