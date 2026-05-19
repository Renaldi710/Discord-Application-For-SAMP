const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { findUcp, deleteUcpWithCleanup, getCharactersByUcp } = require('../db');

async function execute(interaction, ucpName) {
  const existing = await findUcp(ucpName);
  if (!existing) {
    return interaction.reply({
      content: `UCP **${ucpName}** tidak ditemukan di database.`,
      ephemeral: true
    });
  }

  const characters = await getCharactersByUcp(ucpName);

  const embed = new EmbedBuilder()
    .setColor('#ff4444')
    .setTitle('Konfirmasi Refund UCP')
    .setDescription(`Kamu akan menghapus akun UCP **${ucpName}**.\n**Tindakan ini tidak bisa dibatalkan!**`)
    .setFooter({ text: 'Semua karakter dan data akan terhapus permanen.' });

  if (characters.length > 0) {
    const charList = characters.map(c =>
      `**${c.username}** — Level: ${c.level} | Money: $${c.money.toLocaleString()}`
    ).join('\n');
    embed.addFields({ name: `Karakter yang akan terhapus (${characters.length})`, value: charList });
  } else {
    embed.addFields({ name: 'Karakter', value: 'Tidak ada karakter.' });
  }

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`refund_confirm_${ucpName}`)
      .setLabel('Ya, Hapus UCP')
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId('refund_cancel')
      .setLabel('Batal')
      .setStyle(ButtonStyle.Secondary)
  );

  await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
}

async function handleButton(interaction, action, ucpName) {
  if (action === 'cancel') {
    const embed = new EmbedBuilder()
      .setColor('#888888')
      .setTitle('Refund Dibatalkan')
      .setDescription('Proses refund telah dibatalkan.');

    return interaction.update({ embeds: [embed], components: [] });
  }

  if (action === 'confirm') {
    try {
      await deleteUcpWithCleanup(ucpName);

      // Remove role if configured
      const roleId = process.env.DISCORD_ROLE_ID;
      if (roleId) {
        try {
          const member = await interaction.guild.members.fetch(interaction.user.id);
          await member.roles.remove(roleId);
        } catch (err) {
          console.error(`[refund] Failed to remove role: ${err.message}`);
        }
      }

      const embed = new EmbedBuilder()
        .setColor('#00ff88')
        .setTitle('Refund Berhasil')
        .setDescription(`UCP **${ucpName}** dan semua karakter terkait telah dihapus dari database.`);

      await interaction.update({ embeds: [embed], components: [] });
    } catch (err) {
      console.error(`[refund] Error deleting UCP:`, err);
      await interaction.reply({
        content: 'Terjadi kesalahan saat menghapus UCP.',
        ephemeral: true
      });
    }
  }
}

module.exports = { execute, handleButton };
