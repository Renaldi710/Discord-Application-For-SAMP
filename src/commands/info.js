const { EmbedBuilder } = require('discord.js');
const { findUcp, getCharactersByUcp } = require('../db');

async function execute(interaction, ucpName) {
  const ucp = await findUcp(ucpName);
  if (!ucp) {
    return interaction.reply({
      content: `UCP **${ucpName}** tidak ditemukan.`,
      ephemeral: true
    });
  }

  const characters = await getCharactersByUcp(ucpName);

  const embed = new EmbedBuilder()
    .setColor('#0099ff')
    .setTitle(`Info UCP: ${ucp.UCP}`)
    .addFields(
      { name: 'UCP ID', value: String(ucp.ID), inline: true },
      { name: 'Extra Character Slots', value: String(ucp.extrac), inline: true },
      { name: 'Status Verifikasi', value: ucp.verification_code ? 'Belum Verifikasi' : 'Terverifikasi', inline: true }
    );

  if (characters.length > 0) {
    const charList = characters.map(c =>
      `**${c.username}** — Level: ${c.level} | Money: $${c.money.toLocaleString()} | Bank: $${c.bmoney.toLocaleString()}`
    ).join('\n');
    embed.addFields({ name: `Characters (${characters.length})`, value: charList });
  } else {
    embed.addFields({ name: 'Characters', value: 'Belum ada karakter.' });
  }

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

module.exports = { execute };
