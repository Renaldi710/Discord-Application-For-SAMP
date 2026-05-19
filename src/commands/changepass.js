const { findUcp, updatePassword } = require('../db');
const { hashPassword, generateSalt } = require('../utils/hash');
const { isValidPassword } = require('../utils/validation');

async function execute(interaction, ucpName) {
  const existing = await findUcp(ucpName);
  if (!existing) {
    return interaction.reply({
      content: `UCP **${ucpName}** tidak ditemukan di database.`,
      ephemeral: true
    });
  }

  // Validate password format
  if (!isValidPassword(ucpName)) {
    // Note: ucpName is already validated by command options, but we check the new password later
  }

  const { ActionRowBuilder, TextInputBuilder, TextInputStyle, ModalBuilder } = require('discord.js');

  const modal = new ModalBuilder()
    .setCustomId(`changepass_modal_${ucpName}`)
    .setTitle('Ganti Password UCP')
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('new_password')
          .setLabel('Password Baru')
          .setStyle(TextInputStyle.Short)
          .setPlaceholder('4-20 karakter: A-Z a-z 0-9 _ [ ] ( )')
          .setRequired(true)
          .setMinLength(4)
          .setMaxLength(20)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('confirm_password')
          .setLabel('Konfirmasi Password')
          .setStyle(TextInputStyle.Short)
          .setPlaceholder('Ulangi password baru')
          .setRequired(true)
          .setMinLength(4)
          .setMaxLength(20)
      )
    );

  await interaction.showModal(modal);
}

async function handleModal(interaction) {
  const ucpName = interaction.customId.replace('changepass_modal_', '');
  const newPass = interaction.fields.getTextInputValue('new_password');
  const confirmPass = interaction.fields.getTextInputValue('confirm_password');

  if (newPass !== confirmPass) {
    return interaction.reply({
      content: 'Password tidak cocok. Coba lagi.',
      ephemeral: true
    });
  }

  if (!isValidPassword(newPass)) {
    return interaction.reply({
      content: 'Password tidak valid. Hanya boleh: A-Z, a-z, 0-9, _, [ ], ( )',
      ephemeral: true
    });
  }

  const salt = generateSalt();
  const hashed = hashPassword(newPass, salt);

  try {
    await updatePassword(ucpName, hashed, salt);

    await interaction.reply({
      content: `Password untuk UCP **${ucpName}** berhasil diganti.`,
      ephemeral: true
    });
  } catch (err) {
    console.error(`[changepass] Error updating password:`, err);
    await interaction.reply({
      content: 'Terjadi kesalahan saat mengganti password.',
      ephemeral: true
    });
  }
}

module.exports = { execute, handleModal };
