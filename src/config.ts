/**
 * Event configuration.
 *
 * Edit the details below to describe your event. These values are shown on
 * the public invitation page. `defaultCountry` is used when a guest types a
 * phone number without an international country code (e.g. a local Brazilian
 * number); it must be a valid ISO 3166-1 alpha-2 country code.
 */
export const eventConfig = {
  title: "Casamento de Ana & Bruno",
  date: "Sábado, 14 de março de 2026",
  time: "19h00",
  location: "Espaço Villa Jardim — Rua das Acácias, 1200, São Paulo",
  // Country assumed when a phone number is typed without a country code.
  defaultCountry: "BR" as const,
};

export type EventConfig = typeof eventConfig;
