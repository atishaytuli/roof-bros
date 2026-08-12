/**
 * Temporary rollout: skip saving quotes / contact collection; send users to the
 * materials-only page after the modal instead of POST /api/send-quote.
 *
 * Set to `false` to restore the original flow (contact form → submit → DB → /quote-success).
 */
export const TEMP_QUOTE_FLOW_MATERIALS_ONLY = true;
