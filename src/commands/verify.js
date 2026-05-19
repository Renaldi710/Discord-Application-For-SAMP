const { findUcp, clearVerificationCode } = require('../db');
const { isValidUcpName, isValidVerificationCode } = require('../utils/validation');

async function execute(interaction, ucpName, code) {
  if (!isValidUcpName(ucpName)) {
    return interaction.reply({
      content: `Nama UCP tidak valid. Gunakan 3-22 karakter alphanumeric.`,
      ephemeral: true
    });
  }

  if (!isValidVerificationCode(code)) {
    return interaction.reply({
      content: `Kode verifikasi harus 5 digit angka.`,
      ephemeral: true
    });
  }

  const existing = await findUcp(ucpName);
  if (!existing) {
    return interaction.reply({
      content: `UCP **${ucpName}** tidak ditemukan di database. Daftar dulu dengan \`/regis\`.`,
      ephemeral: true
    });
  }

  // Already verified
  if (!existing.verification_code) {
    return interaction.reply({
      content: `UCP **${ucpName}** sudah terverifikasi sebelumnya.`,
      ephemeral: true
    });
  }

  // Wrong code
  if (existing.verification_code !== code) {
    return interaction.reply({
      content: `Kode verifikasi salah untuk UCP **${ucpName}**. Pastikan kode yang kamu masukkan benar.`,
      ephemeral: true
    });
  }

  // Correct code - clear it
  await clearVerificationCode(ucpName);

  await interaction.reply({
    content: `UCP **${ucpName}** berhasil diverifikasi!\nSekarang kamu bisa login ke server SA-MP tanpa kode verifikasi.`,
    ephemeral: true
  });
}

module.exports = { execute };
