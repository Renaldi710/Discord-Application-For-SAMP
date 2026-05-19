const { EmbedBuilder } = require('discord.js');
const { createUcp, findUcp } = require('../db');
const { hashPassword, generateSalt, generatePassword, generateVerificationCode } = require('../utils/hash');
const { isValidUcpName } = require('../utils/validation');

async function execute(interaction) {
  const ucpName = interaction.user.username;

  if (!isValidUcpName(ucpName)) {
    return interaction.reply({
      content: `Username Discord kamu tidak valid sebagai UCP. UCP harus 3-22 karakter alphanumeric.\nGanti username Discord kamu lalu coba lagi.`,
      ephemeral: true
    });
  }

  const existing = await findUcp(ucpName);
  if (existing) {
    return interaction.reply({
      content: `UCP **${ucpName}** sudah terdaftar.\nGunakan \`/changepass\` untuk ganti password atau \`/verify\` untuk verifikasi.`,
      ephemeral: true
    });
  }

  // Generate credentials using same method as gamemode
  const password = generatePassword();
  const salt = generateSalt();
  const hashed = hashPassword(password, salt);
  const code = generateVerificationCode();

  try {
    await createUcp(ucpName, hashed, salt, code);

    // Give role if configured
    const roleId = process.env.DISCORD_ROLE_ID;
    if (roleId) {
      try {
        const member = await interaction.guild.members.fetch(interaction.user.id);
        await member.roles.add(roleId);
      } catch (err) {
        console.error(`[regis] Failed to add role: ${err.message}`);
      }
    }

    const embed = new EmbedBuilder()
      .setColor('#00ff88')
      .setTitle('UCP Berhasil Dibuat!')
      .setDescription(`Akun UCP **${ucpName}** telah berhasil didaftarkan.`)
      .addFields(
        { name: 'UCP Name', value: `\`${ucpName}\``, inline: true },
        { name: 'Password', value: `\`${password}\``, inline: true },
        { name: 'Kode Verifikasi', value: `\`${code}\``, inline: true }
      )
      .addFields(
        { name: 'Cara Login In-Game', value: '1. Join server SA-MP\n2. Masukkan password saat dialog registrasi muncul\n3. Ketik `/verify [kode]` di dalam game untuk verifikasi' }
      )
      .setFooter({ text: 'Simpan kredensial ini! Jangan berikan ke siapapun.' })
      .setTimestamp();

    // Try DM first, fallback to channel
    try {
      await interaction.user.send({ embeds: [embed] });
      await interaction.reply({
        content: `UCP **${ucpName}** berhasil dibuat! Cek DM untuk kredensial login dan kode verifikasi.`,
        ephemeral: true
      });
    } catch {
      await interaction.reply({
        content: `UCP **${ucpName}** berhasil dibuat. Tapi gagal kirim DM.\nPassword: \`${password}\`\nKode Verifikasi: \`${code}\``,
        ephemeral: true
      });
    }
  } catch (err) {
    console.error(`[regis] Error creating UCP:`, err);
    await interaction.reply({
      content: 'Terjadi kesalahan saat membuat UCP. Coba lagi nanti.',
      ephemeral: true
    });
  }
}

module.exports = { execute };
