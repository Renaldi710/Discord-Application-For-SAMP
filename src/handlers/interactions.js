const commands = require('../commands');

/**
 * Handle modal submit interactions.
 * Routes to the correct command's handleModal function based on customId prefix.
 */
async function handleModal(interaction) {
  const customId = interaction.customId;

  if (customId.startsWith('changepass_modal_')) {
    return commands.changepass.handleModal(interaction);
  }

  if (customId.startsWith('reclaim_modal_')) {
    return commands.reclaimucp.handleModal(interaction);
  }

  // Unknown modal - ignore or respond with error
  await interaction.reply({
    content: 'Form tidak dikenali.',
    ephemeral: true
  });
}

/**
 * Handle button click interactions.
 * Routes to the correct command's handleButton function based on customId prefix.
 */
async function handleButton(interaction) {
  const customId = interaction.customId;

  if (customId.startsWith('refund_confirm_')) {
    const ucpName = customId.replace('refund_confirm_', '');
    return commands.refunducp.handleButton(interaction, 'confirm', ucpName);
  }

  if (customId === 'refund_cancel') {
    return commands.refunducp.handleButton(interaction, 'cancel', null);
  }

  // Unknown button - ignore or respond with error
  await interaction.reply({
    content: 'Tombol tidak dikenali.',
    ephemeral: true
  });
}

module.exports = { handleModal, handleButton };
