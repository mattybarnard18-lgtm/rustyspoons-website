import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";

export const verifyPurchaseCommand = new SlashCommandBuilder()
  .setName("verifypurchase")
  .setDescription("Verify a store purchase and trigger entitlement")
  .addStringOption((opt) =>
    opt
      .setName("orderid")
      .setDescription("Order ID from the store")
      .setRequired(true)
  );

export async function verifyPurchaseHandler(interaction: ChatInputCommandInteraction) {
  const orderId = interaction.options.getString("orderid", true);
  // In production: call API to validate Stripe payment and entitlement.
  // Then assign roles and execute RCON grant. For scaffold, acknowledge.
  await interaction.reply({ content: `Purchase ${orderId} verification queued.`, ephemeral: true });
}
