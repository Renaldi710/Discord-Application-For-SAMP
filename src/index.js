const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes
} = require('discord.js');
const { initPool } = require('./db');
const { handleModal, handleButton } = require('./handlers/interactions');
const commands = require('./commands');

// ====== CONFIG ======
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

// ====== SLASH COMMAND DEFINITIONS ======
const commandBuilders = [
  new SlashCommandBuilder()
    .setName('regis')
    .setDescription('Daftar akun UCP baru untuk bermain di server'),

  new SlashCommandBuilder()
    .setName('verify')
    .setDescription('Verifikasi akun UCP dengan kode 5 digit')
    .addStringOption(opt =>
      opt.setName('ucp_name').setDescription('Nama UCP kamu').setRequired(true))
    .addStringOption(opt =>
      opt.setName('code').setDescription('Kode verifikasi 5 digit').setRequired(true)),

  new SlashCommandBuilder()
    .setName('changepass')
    .setDescription('Ganti password akun UCP')
    .addStringOption(opt =>
      opt.setName('ucp_name').setDescription('Nama UCP kamu').setRequired(true)),

  new SlashCommandBuilder()
    .setName('reclaimucp')
    .setDescription('Klaim ulang UCP yang sudah terdaftar')
    .addStringOption(opt =>
      opt.setName('ucp_name').setDescription('Nama UCP yang ingin diklaim').setRequired(true)),

  new SlashCommandBuilder()
    .setName('refunducp')
    .setDescription('Request refund/hapus akun UCP')
    .addStringOption(opt =>
      opt.setName('ucp_name').setDescription('Nama UCP yang ingin di-refund').setRequired(true)),

  new SlashCommandBuilder()
    .setName('checkplayer')
    .setDescription('Cek data pemain di database')
    .addStringOption(opt =>
      opt.setName('name').setDescription('Nama karakter atau UCP').setRequired(true)),

  new SlashCommandBuilder()
    .setName('info')
    .setDescription('Lihat info akun UCP')
    .addStringOption(opt =>
      opt.setName('ucp_name').setDescription('Nama UCP').setRequired(true))
];

const commandData = commandBuilders.map(cmd => cmd.toJSON());

// ====== COMMAND ROUTER ======
async function handleCommand(interaction) {
  const { commandName } = interaction;

  const command = commands[commandName];
  if (!command) {
    return interaction.reply({
      content: 'Command tidak dikenal.',
      ephemeral: true
    });
  }

  try {
    switch (commandName) {
      case 'regis':
        await command.execute(interaction);
        break;
      case 'verify': {
        const ucpName = interaction.options.getString('ucp_name');
        const code = interaction.options.getString('code');
        await command.execute(interaction, ucpName, code);
        break;
      }
      case 'changepass': {
        const ucpName = interaction.options.getString('ucp_name');
        await command.execute(interaction, ucpName);
        break;
      }
      case 'reclaimucp': {
        const ucpName = interaction.options.getString('ucp_name');
        await command.execute(interaction, ucpName);
        break;
      }
      case 'refunducp': {
        const ucpName = interaction.options.getString('ucp_name');
        await command.execute(interaction, ucpName);
        break;
      }
      case 'checkplayer': {
        const name = interaction.options.getString('name');
        await command.execute(interaction, name);
        break;
      }
      case 'info': {
        const ucpName = interaction.options.getString('ucp_name');
        await command.execute(interaction, ucpName);
        break;
      }
      default:
        await interaction.reply({
          content: 'Command tidak dikenal.',
          ephemeral: true
        });
    }
  } catch (err) {
    console.error(`[command] Error handling ${commandName}:`, err);

    const msg = {
      content: 'Terjadi kesalahan. Coba lagi nanti.',
      ephemeral: true
    };

    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply(msg);
    } else {
      await interaction.followUp(msg);
    }
  }
}

// ====== EVENT HANDLERS ======
client.once('ready', () => {
  console.log(`UCP Bot online as ${client.user.tag}`);
  console.log(`Connected to ${client.guilds.cache.size} guild(s)`);
});

client.on('interactionCreate', async (interaction) => {
  if (interaction.isChatInputCommand()) {
    return handleCommand(interaction);
  }

  if (interaction.isModalSubmit()) {
    return handleModal(interaction);
  }

  if (interaction.isButton()) {
    return handleButton(interaction);
  }
});

// ====== REGISTER COMMANDS ======
async function registerCommands() {
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  const guildId = process.env.DISCORD_GUILD_ID;

  if (!guildId) {
    console.warn('[init] DISCORD_GUILD_ID not set. Commands will not be registered.');
    return;
  }

  try {
    console.log('[init] Registering slash commands...');
    await rest.put(
      Routes.applicationGuildCommands(process.env.DISCORD_CLIENT_ID, guildId),
      { body: commandData }
    );
    console.log('[init] Slash commands registered successfully.');
  } catch (err) {
    console.error('[init] Error registering commands:', err);
  }
}

// ====== INIT ======
async function main() {
  // Validate required env vars
  const required = ['DISCORD_TOKEN', 'DISCORD_CLIENT_ID', 'DISCORD_GUILD_ID'];
  for (const key of required) {
    if (!process.env[key]) {
      console.error(`[init] Missing required env var: ${key}`);
      process.exit(1);
    }
  }

  // Initialize database
  try {
    initPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'gurp'
    });

    // Test connection
    const { getPool } = require('./db');
    await getPool().query('SELECT 1');
    console.log('[init] Database connected successfully.');
  } catch (err) {
    console.error('[init] Failed to connect to database:', err.message);
    process.exit(1);
  }

  // Register commands
  await registerCommands();

  // Login
  await client.login(process.env.DISCORD_TOKEN);
}

main().catch(err => {
  console.error('[init] Fatal error:', err);
  process.exit(1);
});
