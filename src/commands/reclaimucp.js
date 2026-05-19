const { EmbedBuilder, ActionRowBuilder, TextInputBuilder, TextInputStyle, ModalBuilder } = require('discord.js');
const { findUcp, createReclaimRequest } = require('../db');

async function execute(interaction, ucpName) {
  const existing = await findUcp(ucpName);
  if (!existing) {
    return interaction.reply({
      content: `UCP **${ucpName}** tidak ditemukan di database.`,
      ephemeral: true
    });
  }

  const modal = new ModalBuilder()
    .setCustomId(`reclaim_modal_${ucpName}`)
    .setTitle('Reclaim UCP')
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('reason')
          .setLabel('Alasan Reclaim')
          .setStyle(TextInputStyle.Paragraph)
          .setPlaceholder('Jelaskan mengapa kamu ingin reclaim UCP ini...')
          .setRequired(true)
          .setMaxLength(500)
      )
    );

  await interaction.showModal(modal);
}

async function handleModal(interaction) {
  const ucpName = interaction.customId.replace('reclaim_modal_', '');
  const reason = interaction.fields.getTextInputValue('reason');

  try {
    const requestId = await createReclaimRequest(ucpName, interaction.user.id, reason);

    // Send notification to admin channel if configured
    const adminChannelId = process.env.ADMIN_CHANNEL_ID;
    if (adminChannelId) {
      try {
        const channel = await interaction.client.channels.fetch(adminChannelId);
        const embed = new EmbedBuilder()
          .setColor('#ff9900')
          .setTitle('Reclaim UCP Request')
          .addFields(
            { name: 'Request ID', value: String(requestId), inline: true },
            { name: 'UCP Name', value: ucpName, inline: true },
            { name: 'Discord', value: `<@${interaction.user.id}> (\`${interaction.user.id}\`)`, inline: true },
            { name: 'Reason', value: reason }
          )
          .setFooter({ text: `User ID: ${interaction.user.id}` })
          .setTimestamp();

        await channel.send({ embeds: [embed] });
      } catch (err) {
        console.error(`[reclaim] Failed to send admin notification: ${err.message}`);
      }
    }

    await interaction.reply({
      content: `Request reclaim untuk UCP **${ucpName}** telah dikirim (ID: #${requestId}).\nAdmin akan meninjau request kamu.`,
      ephemeral: true
    });
  } catch (err) {
    console.error(`[reclaim] Error creating reclaim request:`, err);
    await interaction.reply({
      content: 'Terjadi kesalahan saat mengirim request reclaim.',
      ephemeral: true
    });
  }
}

module.exports = { execute, handleModal };
