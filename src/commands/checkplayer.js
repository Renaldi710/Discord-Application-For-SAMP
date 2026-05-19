const { EmbedBuilder } = require('discord.js');
const { findPlayerByName, getCharactersByUcp, findUcp } = require('../db');

async function execute(interaction, playerName) {
  // Try to find as character name first
  const player = await findPlayerByName(playerName);

  if (player) {
    const embed = new EmbedBuilder()
      .setColor('#00ff88')
      .setTitle('Player Ditemukan')
      .addFields(
        { name: 'Karakter', value: `\`${player.username}\``, inline: true },
        { name: 'UCP', value: `\`${player.ucp}\``, inline: true },
        { name: 'Level', value: String(player.level), inline: true },
        { name: 'Money', value: `$${player.money.toLocaleString()}`, inline: true },
        { name: 'Bank', value: `$${player.bmoney.toLocaleString()}`, inline: true }
      )
      .setFooter({ text: 'Catatan: Bot tidak bisa mengecek status online/offline player secara real-time. Gunakan /checkplayer in-game untuk info lengkap.' });

    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  // Try to find as UCP name
  const ucp = await findUcp(playerName);
  if (ucp) {
    const characters = await getCharactersByUcp(playerName);

    const embed = new EmbedBuilder()
      .setColor('#ff9900')
      .setTitle(`UCP: ${ucp.UCP}`)
      .setDescription(`UCP ditemukan tapi bukan nama karakter.`);

    if (characters.length > 0) {
      const charList = characters.map(c => `\`${c.username}\` (Level ${c.level})`).join('\n');
      embed.addFields({ name: 'Karakter di UCP ini', value: charList });
    } else {
      embed.addFields({ name: 'Karakter', value: 'Belum ada karakter.' });
    }

    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  // Not found
  await interaction.reply({
    content: `Player atau UCP **${playerName}** tidak ditemukan di database.`,
    ephemeral: true
  });
}

module.exports = { execute };
