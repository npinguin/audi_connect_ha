/* Audi Connect — normal user vehicle experience. Native HA state and actions only. */
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const title = (value) => String(value ?? "").replace(/_/g, " ");
const available = (state) =>
  !!state && !["unavailable", "unknown"].includes(state.state);
const TABS = [
  "Overview",
  "Charging",
  "Climate",
  "Access & Security",
  "Location",
  "Trips & Consumption",
  "Service & Health",
  "Vehicle & Documents",
  "Settings",
];
const TAB_LABEL = {
  "Access & Security": "Access",
  "Trips & Consumption": "Trips",
  "Service & Health": "Service",
  "Vehicle & Documents": "Vehicle",
};
const PRIMARY = {
  Overview: [
    "sensor.state_of_charge",
    "sensor.tank_level",
    "sensor.range",
    "sensor.charging_state",
    "sensor.climatisation_state",
    "sensor.door_status",
    "sensor.window_status",
    "sensor.parked_in",
    "sensor.service_overview",
  ],
  Charging: [
    "sensor.state_of_charge",
    "sensor.charging_state",
    "sensor.charging_power",
    "sensor.charging_complete_time",
    "sensor.remaining_charging_time",
    "binary_sensor.plug_state",
    "sensor.active_charging_profile_name",
  ],
  Climate: [
    "climate.climatisation",
    "sensor.climatisation_state",
    "sensor.outdoor_temperature",
    "sensor.next_climatisation_timer_local",
    "sensor.remaining_climatisation_time",
  ],
  "Access & Security": [
    "lock.lock",
    "sensor.door_status",
    "sensor.window_status",
    "binary_sensor.any_door_open",
    "binary_sensor.any_door_unlocked",
    "binary_sensor.any_window_open",
  ],
  Location: [
    "sensor.parked_in",
    "sensor.parking_address",
    "sensor.park_time",
    "sensor.position_last_updated",
    "device_tracker.position",
  ],
  "Trips & Consumption": [
    "sensor.last_trip_distance",
    "sensor.last_trip_duration",
    "sensor.last_trip_average_fuel_consumption",
    "sensor.last_trip_average_electric_consumption",
    "sensor.last_trip_fuel_consumption",
    "sensor.last_trip_electric_consumption",
  ],
  "Service & Health": [
    "sensor.service_overview",
    "sensor.service_inspection_time",
    "sensor.service_inspection_distance",
    "sensor.oil_change_time",
    "sensor.oil_change_distance",
    "sensor.local_dealer",
  ],
  "Vehicle & Documents": [
    "sensor.model",
    "sensor.car_type",
    "sensor.primary_engine_type",
    "sensor.secondary_engine_type",
  ],
};
const OVERVIEW = [
  "sensor.state_of_charge",
  "sensor.tank_level",
  "sensor.range",
  "sensor.vehicle_data_freshness",
  "sensor.vehicle_data_age",
  "sensor.charging_state",
  "sensor.climatisation_state",
  "sensor.door_status",
  "sensor.window_status",
  "sensor.parked_in",
  "sensor.mileage",
  "sensor.service_overview",
];
const GROUPS = {
  Charging:
    /^(sensor\.(state_of_charge|range|hybrid_range|primary_engine_range|secondary_engine_range|charging_|charge_power_|energy_flow|external_power|max_charge_current|actual_charge_rate|plug_led|remaining_charging|target_state_of_charge|active_charging_profile|preferred_charging|charging_timer_|charging_current_|charging_plug_auto_unlock)|binary_sensor\.plug_|number\.|select\.|switch\.charging$|button\.(start_charging|stop_charging))/,
  Climate:
    /^(climate\.|sensor\.(climatisation_|outdoor_temperature|remaining_climatisation|next_climatisation|preheater_)|switch\.(climate|climatisation|preheater|window_heating)|binary_sensor\.glass_surface_heating|button\.(start_window|stop_window))/,
  "Access & Security":
    /^(lock\.|sensor\.(door|window)|binary_sensor\.(safelock|any_window|any_door|trunk|hood|left_|right_|sun_roof|roof_cover|parking_light)|button\.(flash_lights|start_engine|stop_engine))/,
  Location:
    /^(device_tracker\.|sensor\.(park|position_last_updated)|binary_sensor\.is_moving)/,
  "Trips & Consumption":
    /^sensor\.(last_trip|shortterm_|longterm_|trip_history)/,
  "Service & Health":
    /^(sensor\.(service_|oil_|local_dealer|mileage)|binary_sensor\.(oil_level|braking_status))/,
  "Vehicle & Documents":
    /^sensor\.(model|car_type|primary_engine_type|secondary_engine_type|vehicle_reported_|vehicle_data_|last_update_time|mileage|cloud_last_successful_poll)/,
};
const QUICK = [
  "switch.charging",
  "switch.climate_quick_control",
  "lock.lock",
  "button.flash_lights",
  "button.start_charging_modern",
  "button.stop_charging_modern",
  "climate.climatisation",
  "button.v3_refresh_cloud",
  "button.refresh_vehicle_data",
  "button.wake_vehicle_modern",
];
const DOCS = [
  ["Owner's Manual", "https://ownersmanual.audi.com/"],
  ["myAudi", "https://my.audi.com/"],
  ["EU Data Act", "https://eu-data-act.vwgroup-datahub.com/"],
];
function imageURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      url.hostname === "mediaservice.audi.com" &&
      !url.username &&
      !url.password &&
      !url.port &&
      !url.hash
      ? url.href
      : "";
  } catch {
    return "";
  }
}
function quality(state) {
  if (!state) return "Unavailable";
  const a = state.attributes || {};
  if (a.state_is_optimistic) return "Requested — awaiting vehicle";
  if (
    a.state_source === "last_known_vehicle" ||
    String(a.vehicle_freshness).startsWith("stale")
  )
    return "Last known";
  if (a.vehicle_freshness === "unknown" || a.state_source === "unknown")
    return "Current state unknown";
  if (!available(state))
    return state.state === "unknown" ? "Unknown" : "Unavailable";
  return a.vehicle_freshness === "fresh" ? "Fresh" : "";
}
function valueText(state) {
  if (!available(state))
    return state?.state === "unknown" ? "Unknown" : "Unavailable";
  if (state.attributes?.state_is_optimistic)
    return "Requested: " + title(state.state);
  return (
    title(state.state) +
    (state.attributes?.unit_of_measurement
      ? " " + state.attributes.unit_of_measurement
      : "")
  );
}
function actionsFor(row, state) {
  if (!row.control || !state || state.state === "unavailable") return [];
  const a = state.attributes || {};
  const domain = row.key.split(".")[0];
  if (domain === "button") return [{ service: "press", label: row.name }];
  if (domain === "lock")
    return [
      a.lock_enabled && { service: "lock", label: "Lock" },
      a.unlock_enabled && { service: "unlock", label: "Unlock" },
    ].filter(Boolean);
  if (domain === "climate")
    return [
      a.start_enabled && { service: "turn_on", label: "Start climate" },
      a.stop_enabled && { service: "turn_off", label: "Stop climate" },
    ].filter(Boolean);
  if (domain === "switch")
    return [
      (a.on_enabled ??
        a.control_actions?.start ??
        a.control_actions?.enable) === true && {
        service: "turn_on",
        label:
          row.key === "switch.charging"
            ? "Start charging"
            : row.key === "switch.climate_quick_control"
              ? "Start climate"
              : "Turn on",
      },
      (a.off_enabled ??
        a.control_actions?.stop ??
        a.control_actions?.disable) === true && {
        service: "turn_off",
        label:
          row.key === "switch.charging"
            ? "Stop charging"
            : row.key === "switch.climate_quick_control"
              ? "Stop climate"
              : "Turn off",
      },
    ].filter(Boolean);
  return [];
}
const PANEL_LABELS = {
  "Overview": [
    "Overzicht",
    "Vue d’ensemble",
    "Übersicht"
  ],
  "Charging": [
    "Laden",
    "Recharge",
    "Laden"
  ],
  "Climate": [
    "Klimaat",
    "Climatisation",
    "Klima"
  ],
  "Access": [
    "Toegang",
    "Accès",
    "Zugang"
  ],
  "Location": [
    "Locatie",
    "Localisation",
    "Standort"
  ],
  "Trips": [
    "Ritten",
    "Trajets",
    "Fahrten"
  ],
  "Service": [
    "Onderhoud",
    "Entretien",
    "Service"
  ],
  "Vehicle": [
    "Voertuig",
    "Véhicule",
    "Fahrzeug"
  ],
  "Settings": [
    "Instellingen",
    "Paramètres",
    "Einstellungen"
  ],
  "My garage": [
    "Mijn garage",
    "Mon garage",
    "Meine Garage"
  ],
  "Quick actions": [
    "Snelle acties",
    "Actions rapides",
    "Schnellaktionen"
  ],
  "Vehicle status": [
    "Voertuigstatus",
    "État du véhicule",
    "Fahrzeugstatus"
  ],
  "Battery": [
    "Batterij",
    "Batterie",
    "Batterie"
  ],
  "Fuel": [
    "Brandstof",
    "Carburant",
    "Kraftstoff"
  ],
  "Charge": [
    "Laden",
    "Recharger",
    "Laden"
  ],
  "Flash": [
    "Lichtsignaal",
    "Appel de phares",
    "Lichthupe"
  ],
  "Lock": [
    "Vergrendelen",
    "Verrouiller",
    "Verriegeln"
  ],
  "Unlock": [
    "Ontgrendelen",
    "Déverrouiller",
    "Entriegeln"
  ],
  "Doors": [
    "Deuren",
    "Portes",
    "Türen"
  ],
  "Windows": [
    "Ramen",
    "Vitres",
    "Fenster"
  ],
  "Odometer": [
    "Kilometerstand",
    "Kilométrage",
    "Kilometerstand"
  ],
  "Maintenance": [
    "Onderhoud",
    "Entretien",
    "Wartung"
  ],
  "Service & maintenance": [
    "Service en onderhoud",
    "Service et entretien",
    "Service und Wartung"
  ],
  "Vehicle data": [
    "Voertuiggegevens",
    "Données du véhicule",
    "Fahrzeugdaten"
  ],
  "Vehicle functions": [
    "Voertuigfuncties",
    "Fonctions du véhicule",
    "Fahrzeugfunktionen"
  ],
  "Total range": [
    "Totale actieradius",
    "Autonomie totale",
    "Gesamtreichweite"
  ],
  "electric range": [
    "Elektrische actieradius",
    "Autonomie électrique",
    "Elektrische Reichweite"
  ],
  "fuel range": [
    "Actieradius brandstof",
    "Autonomie carburant",
    "Kraftstoffreichweite"
  ],
  "Parked": [
    "Geparkeerd",
    "Stationné",
    "Geparkt"
  ],
  "Fresh": [
    "Actueel",
    "Récent",
    "Aktuell"
  ],
  "Last known": [
    "Laatst bekend",
    "Dernière valeur connue",
    "Zuletzt bekannt"
  ],
  "Current state unknown": [
    "Huidige toestand onbekend",
    "État actuel inconnu",
    "Aktueller Zustand unbekannt"
  ],
  "Freshness unknown": [
    "Actualiteit onbekend",
    "Actualité inconnue",
    "Aktualität unbekannt"
  ],
  "Unknown": [
    "Onbekend",
    "Inconnu",
    "Unbekannt"
  ],
  "Unavailable": [
    "Niet beschikbaar",
    "Indisponible",
    "Nicht verfügbar"
  ],
  "Available": [
    "Beschikbaar",
    "Disponible",
    "Verfügbar"
  ],
  "Requested — awaiting vehicle": [
    "Aangevraagd — wacht op voertuig",
    "Demandé — en attente du véhicule",
    "Angefordert — warte auf Fahrzeug"
  ],
  "Requested · awaiting vehicle": [
    "Aangevraagd · wacht op voertuig",
    "Demandé · en attente du véhicule",
    "Angefordert · warte auf Fahrzeug"
  ],
  "Requested: ": [
    "Aangevraagd: ",
    "Demandé : ",
    "Angefordert: "
  ],
  "Refresh view": [
    "Weergave vernieuwen",
    "Actualiser l’affichage",
    "Ansicht aktualisieren"
  ],
  "Manufacturer vehicle image": [
    "Voertuigafbeelding van Audi",
    "Image du véhicule Audi",
    "Audi-Fahrzeugbild"
  ],
  "Actions": [
    "Acties",
    "Actions",
    "Aktionen"
  ],
  "Current status": [
    "Huidige status",
    "État actuel",
    "Aktueller Status"
  ],
  "Additional information": [
    "Aanvullende informatie",
    "Informations complémentaires",
    "Weitere Informationen"
  ],
  "More details": [
    "Meer details",
    "Plus de détails",
    "Mehr Details"
  ],
  "Hide details": [
    "Details verbergen",
    "Masquer les détails",
    "Details ausblenden"
  ],
  "Details": [
    "Details",
    "Détails",
    "Details"
  ],
  "Control / edit": [
    "Bedienen / wijzigen",
    "Commander / modifier",
    "Bedienen / ändern"
  ],
  "Apply": [
    "Toepassen",
    "Appliquer",
    "Übernehmen"
  ],
  "Start charging": [
    "Laden starten",
    "Démarrer la recharge",
    "Laden starten"
  ],
  "Stop charging": [
    "Laden stoppen",
    "Arrêter la recharge",
    "Laden stoppen"
  ],
  "Start climate": [
    "Klimaat starten",
    "Démarrer la climatisation",
    "Klimatisierung starten"
  ],
  "Stop climate": [
    "Klimaat stoppen",
    "Arrêter la climatisation",
    "Klimatisierung stoppen"
  ],
  "Turn on": [
    "Inschakelen",
    "Activer",
    "Einschalten"
  ],
  "Turn off": [
    "Uitschakelen",
    "Désactiver",
    "Ausschalten"
  ],
  "Cabin climate": [
    "Interieurklimaat",
    "Climatisation de l’habitacle",
    "Innenraumklima"
  ],
  "Climate details": [
    "Klimaatdetails",
    "Détails de climatisation",
    "Klimadetails"
  ],
  "Target temperature": [
    "Gewenste temperatuur",
    "Température cible",
    "Zieltemperatur"
  ],
  "Target temperature unavailable": [
    "Gewenste temperatuur niet beschikbaar",
    "Température cible indisponible",
    "Zieltemperatur nicht verfügbar"
  ],
  "Local preference · applied on next start": [
    "Lokale voorkeur · toegepast bij volgende start",
    "Préférence locale · au prochain démarrage",
    "Lokale Einstellung · beim nächsten Start"
  ],
  "Requested temperature · awaiting vehicle": [
    "Temperatuur aangevraagd · wacht op voertuig",
    "Température demandée · en attente du véhicule",
    "Temperatur angefordert · warte auf Fahrzeug"
  ],
  "Last reported target": [
    "Laatst gemelde temperatuur",
    "Dernière consigne signalée",
    "Zuletzt gemeldete Zieltemperatur"
  ],
  "Charging status": [
    "Laadstatus",
    "État de recharge",
    "Ladestatus"
  ],
  "Plug": [
    "Laadstekker",
    "Prise",
    "Ladestecker"
  ],
  "Charging power": [
    "Laadvermogen",
    "Puissance de recharge",
    "Ladeleistung"
  ],
  "Time remaining": [
    "Resterende tijd",
    "Temps restant",
    "Restzeit"
  ],
  "Estimated completion": [
    "Verwacht einde",
    "Fin estimée",
    "Voraussichtliches Ende"
  ],
  "Charging schedules": [
    "Laadschema’s",
    "Programmes de recharge",
    "Ladezeitpläne"
  ],
  "Departure schedules": [
    "Vertrekschema’s",
    "Horaires de départ",
    "Abfahrtszeitpläne"
  ],
  "Climate schedules": [
    "Klimaatschema’s",
    "Programmes de climatisation",
    "Klimazeitpläne"
  ],
  "Ventilation schedules": [
    "Ventilatieschema’s",
    "Programmes de ventilation",
    "Lüftungszeitpläne"
  ],
  "Time not reported": [
    "Tijd niet gemeld",
    "Heure non communiquée",
    "Uhrzeit nicht gemeldet"
  ],
  "Reported schedule": [
    "Gemeld schema",
    "Programme signalé",
    "Gemeldeter Zeitplan"
  ],
  "Enabled": [
    "Actief",
    "Activé",
    "Aktiv"
  ],
  "Disabled": [
    "Uitgeschakeld",
    "Désactivé",
    "Deaktiviert"
  ],
  "Read-only vehicle schedule": [
    "Alleen-lezen voertuigschema",
    "Programme du véhicule en lecture seule",
    "Fahrzeugzeitplan nur lesbar"
  ],
  "Schedules were returned but could not be interpreted.": [
    "Schema’s ontvangen maar niet interpreteerbaar.",
    "Programmes reçus mais non interprétables.",
    "Zeitpläne empfangen, aber nicht interpretierbar."
  ],
  "No schedules reported in this response.": [
    "Geen schema’s gemeld in dit antwoord.",
    "Aucun programme signalé dans cette réponse.",
    "Keine Zeitpläne in dieser Antwort gemeldet."
  ],
  "Last reported parking position": [
    "Laatst gemelde parkeerlocatie",
    "Dernière position de stationnement",
    "Zuletzt gemeldete Parkposition"
  ],
  "Not live driving GPS.": [
    "Geen live GPS tijdens het rijden.",
    "Pas de GPS en direct.",
    "Kein Live-GPS während der Fahrt."
  ],
  "Open parking map": [
    "Open parkeerkaart",
    "Ouvrir la carte",
    "Parkkarte öffnen"
  ],
  "Parking position unavailable.": [
    "Parkeerlocatie niet beschikbaar.",
    "Position de stationnement indisponible.",
    "Parkposition nicht verfügbar."
  ],
  "Last trip": [
    "Laatste rit",
    "Dernier trajet",
    "Letzte Fahrt"
  ],
  "Observed trip archive": [
    "Beschikbare rittenhistoriek",
    "Historique des trajets observés",
    "Erfasste Fahrtenhistorie"
  ],
  "Recorded trips only; not a complete lifetime history.": [
    "Alleen geregistreerde ritten; geen volledige historiek.",
    "Trajets enregistrés uniquement ; historique incomplet.",
    "Nur erfasste Fahrten; keine vollständige Historie."
  ],
  "Load latest": [
    "Laatste ritten laden",
    "Charger les derniers trajets",
    "Neueste Fahrten laden"
  ],
  "Export JSON": [
    "JSON exporteren",
    "Exporter JSON",
    "JSON exportieren"
  ],
  "Date": [
    "Datum",
    "Date",
    "Datum"
  ],
  "Distance": [
    "Afstand",
    "Distance",
    "Strecke"
  ],
  "Electric": [
    "Elektrisch",
    "Électrique",
    "Elektrisch"
  ],
  "Previous": [
    "Vorige",
    "Précédent",
    "Zurück"
  ],
  "Next": [
    "Volgende",
    "Suivant",
    "Weiter"
  ],
  "Distance per recorded trip": [
    "Afstand per geregistreerde rit",
    "Distance par trajet enregistré",
    "Strecke pro erfasster Fahrt"
  ],
  "archived records": [
    "geregistreerde ritten",
    "trajets enregistrés",
    "erfasste Fahrten"
  ],
  "Service preferences": [
    "Onderhoudsvoorkeuren",
    "Préférences d’entretien",
    "Serviceeinstellungen"
  ],
  "Your local information, not manufacturer records.": [
    "Jouw lokale gegevens, geen fabrikantgegevens.",
    "Vos données locales, pas celles du constructeur.",
    "Ihre lokalen Angaben, keine Herstellerdaten."
  ],
  "Dealer": [
    "Dealer",
    "Concessionnaire",
    "Händler"
  ],
  "City": [
    "Gemeente",
    "Ville",
    "Ort"
  ],
  "Address": [
    "Adres",
    "Adresse",
    "Adresse"
  ],
  "Phone": [
    "Telefoon",
    "Téléphone",
    "Telefon"
  ],
  "Website": [
    "Website",
    "Site web",
    "Website"
  ],
  "Next appointment": [
    "Volgende afspraak",
    "Prochain rendez-vous",
    "Nächster Termin"
  ],
  "Warranty expiry": [
    "Einde garantie",
    "Fin de garantie",
    "Garantieablauf"
  ],
  "Save details": [
    "Gegevens bewaren",
    "Enregistrer",
    "Angaben speichern"
  ],
  "Close": [
    "Sluiten",
    "Fermer",
    "Schließen"
  ],
  "Edit service details": [
    "Onderhoudsgegevens wijzigen",
    "Modifier les données d’entretien",
    "Servicedaten ändern"
  ],
  "Vehicle health & notices": [
    "Voertuigconditie en meldingen",
    "État du véhicule et alertes",
    "Fahrzeugzustand und Hinweise"
  ],
  "Tyre warning reported by Audi.": [
    "Audi meldt een bandenwaarschuwing.",
    "Alerte pneumatiques signalée par Audi.",
    "Audi meldet eine Reifenwarnung."
  ],
  "No specific warning was returned. This does not establish that the vehicle has no faults or recalls.": [
    "Geen specifieke waarschuwing ontvangen. Dit bewijst niet dat er geen defecten of terugroepacties zijn.",
    "Aucune alerte précise reçue. Cela ne prouve pas l’absence de défauts ou de rappels.",
    "Keine konkrete Warnung erhalten. Das beweist nicht, dass keine Fehler oder Rückrufe vorliegen."
  ],
  "Reported vehicle notice": [
    "Gemelde voertuigmelding",
    "Avis véhicule signalé",
    "Gemeldeter Fahrzeughinweis"
  ],
  "Capture time unknown": [
    "Meettijd onbekend",
    "Heure de mesure inconnue",
    "Messzeit unbekannt"
  ],
  "Connected services": [
    "Verbonden diensten",
    "Services connectés",
    "Vernetzte Dienste"
  ],
  "Reported by Audi": [
    "Gemeld door Audi",
    "Signalé par Audi",
    "Von Audi gemeldet"
  ],
  "Expires": [
    "Vervalt",
    "Expire",
    "Läuft ab"
  ],
  "Expiry not reported": [
    "Vervaldatum niet gemeld",
    "Expiration non communiquée",
    "Ablaufdatum nicht gemeldet"
  ],
  "No service records returned.": [
    "Geen dienstgegevens ontvangen.",
    "Aucune donnée de service reçue.",
    "Keine Dienstdaten erhalten."
  ],
  "Vehicle identity": [
    "Voertuigidentiteit",
    "Identité du véhicule",
    "Fahrzeugidentität"
  ],
  "Model year unknown": [
    "Modeljaar onbekend",
    "Année-modèle inconnue",
    "Modelljahr unbekannt"
  ],
  "Powertrain unknown": [
    "Aandrijving onbekend",
    "Motorisation inconnue",
    "Antrieb unbekannt"
  ],
  "Last known manufacturer identity": [
    "Laatst bekende fabrikantidentiteit",
    "Dernière identité constructeur connue",
    "Zuletzt bekannte Herstelleridentität"
  ],
  "Last known registry identity": [
    "Laatst bekende registratie-identiteit",
    "Dernière identité enregistrée connue",
    "Zuletzt bekannte Registry-Identität"
  ],
  "Manufacturer information when reported": [
    "Fabrikantgegevens indien gemeld",
    "Données constructeur si disponibles",
    "Herstellerangaben soweit gemeldet"
  ],
  "Official documents & information": [
    "Officiële documenten en informatie",
    "Documents et informations officiels",
    "Offizielle Dokumente und Informationen"
  ],
  "Open the official Audi services for your vehicle.": [
    "Open de officiële Audi-diensten voor jouw voertuig.",
    "Ouvrez les services Audi officiels pour votre véhicule.",
    "Öffnen Sie die offiziellen Audi-Dienste für Ihr Fahrzeug."
  ],
  "Owner's Manual": [
    "Instructieboekje",
    "Manuel du propriétaire",
    "Betriebsanleitung"
  ],
  "Manage service details": [
    "Onderhoudsgegevens beheren",
    "Gérer les données d’entretien",
    "Servicedaten verwalten"
  ],
  "Open Audi Connect configuration": [
    "Open Audi Connect-configuratie",
    "Ouvrir la configuration Audi Connect",
    "Audi Connect konfigurieren"
  ],
  "Edit local dealer, warranty and appointment information in Service & maintenance.": [
    "Wijzig lokale dealer-, garantie- en afspraakgegevens bij Service en onderhoud.",
    "Modifiez les données locales de concessionnaire, garantie et rendez-vous dans Service et entretien.",
    "Lokale Händler-, Garantie- und Termindaten unter Service und Wartung ändern."
  ],
  "Configuration": [
    "Configuratie",
    "Configuration",
    "Konfiguration"
  ],
  "Manage your account, vehicle preferences, service details and connected data sources.": [
    "Beheer je account, voertuigvoorkeuren, onderhoudsgegevens en verbonden databronnen.",
    "Gérez votre compte, vos préférences, vos données d’entretien et les sources connectées.",
    "Verwalten Sie Konto, Fahrzeugeinstellungen, Servicedaten und verbundene Datenquellen."
  ],
  "Manage account & preferences": [
    "Account en voorkeuren beheren",
    "Gérer le compte et les préférences",
    "Konto und Einstellungen verwalten"
  ],
  "Vehicle device & entities": [
    "Home Assistant-voertuiginstellingen",
    "Paramètres du véhicule dans Home Assistant",
    "Fahrzeugeinstellungen in Home Assistant"
  ],
  "Account configuration requires a Home Assistant administrator. You can manage permitted vehicle controls on the function tabs.": [
    "Accountconfiguratie vereist een Home Assistant-beheerder. Gebruik de toegestane bediening op de functietabs.",
    "La configuration du compte nécessite un administrateur Home Assistant. Utilisez les commandes autorisées dans les onglets.",
    "Die Kontokonfiguration erfordert einen Home Assistant-Administrator. Erlaubte Fahrzeugsteuerungen finden Sie in den Funktionsreitern."
  ],
  "Check that your Audi account is connected and that you have access to a vehicle.": [
    "Controleer je Audi-account en toegang tot een voertuig.",
    "Vérifiez votre compte Audi et l’accès à un véhicule.",
    "Prüfen Sie Ihr Audi-Konto und den Fahrzeugzugriff."
  ],
  "Loading vehicles…": [
    "Voertuigen laden…",
    "Chargement des véhicules…",
    "Fahrzeuge werden geladen…"
  ],
  "No accessible Audi vehicles": [
    "Geen toegankelijke Audi-voertuigen",
    "Aucun véhicule Audi accessible",
    "Keine zugänglichen Audi-Fahrzeuge"
  ],
  "Request pending": [
    "Aanvraag loopt",
    "Demande en cours",
    "Anfrage ausstehend"
  ],
  "Request accepted · awaiting vehicle": [
    "Aanvraag aanvaard · wacht op voertuig",
    "Demande acceptée · en attente du véhicule",
    "Anfrage angenommen · warte auf Fahrzeug"
  ],
  "Audi reports completion · check vehicle": [
    "Audi meldt voltooiing · controleer voertuig",
    "Audi signale la fin · vérifier le véhicule",
    "Audi meldet Abschluss · Fahrzeug prüfen"
  ],
  "Matching vehicle observation": [
    "Overeenstemmende voertuigmeting",
    "Observation correspondante du véhicule",
    "Übereinstimmende Fahrzeugbeobachtung"
  ],
  "Request rejected": [
    "Aanvraag geweigerd",
    "Demande refusée",
    "Anfrage abgelehnt"
  ],
  "Outcome uncertain · check before retrying": [
    "Uitkomst onzeker · controleer vóór herhaling",
    "Résultat incertain · vérifier avant de réessayer",
    "Ergebnis ungewiss · vor erneutem Versuch prüfen"
  ],
  "Check request status": [
    "Controleer de aanvraagstatus",
    "Vérifier l’état de la demande",
    "Anfragestatus prüfen"
  ],
  "Vehicle list unavailable. Refresh to try again.": [
    "Voertuiglijst niet beschikbaar. Vernieuw om opnieuw te proberen.",
    "Liste des véhicules indisponible. Actualisez pour réessayer.",
    "Fahrzeugliste nicht verfügbar. Aktualisieren und erneut versuchen."
  ],
  "Sending request…": [
    "Aanvraag versturen…",
    "Envoi de la demande…",
    "Anfrage wird gesendet…"
  ],
  "Request returned. Check the reported vehicle state; physical execution is not confirmed.": [
    "Aanvraag beantwoord. Controleer de voertuigstatus; fysieke uitvoering is niet bevestigd.",
    "Réponse reçue. Vérifiez l’état du véhicule ; l’exécution physique n’est pas confirmée.",
    "Antwort erhalten. Fahrzeugstatus prüfen; physische Ausführung nicht bestätigt."
  ],
  "Request failed or outcome is uncertain. Check vehicle status before trying again.": [
    "Aanvraag mislukt of uitkomst onzeker. Controleer het voertuig vóór herhaling.",
    "Échec ou résultat incertain. Vérifiez le véhicule avant de réessayer.",
    "Anfrage fehlgeschlagen oder Ergebnis ungewiss. Fahrzeug vor erneutem Versuch prüfen."
  ],
  "Choose a value within the available range.": [
    "Kies een waarde binnen het beschikbare bereik.",
    "Choisissez une valeur dans la plage autorisée.",
    "Wählen Sie einen Wert im verfügbaren Bereich."
  ],
  "Settings request returned. Check the reported value before relying on the change.": [
    "Instellingsaanvraag beantwoord. Controleer de gemelde waarde.",
    "Réponse reçue. Vérifiez la valeur signalée avant de vous fier au changement.",
    "Einstellungsanfrage beantwortet. Gemeldeten Wert prüfen."
  ],
  "Settings request failed or is uncertain. Your edit is retained.": [
    "Instellingsaanvraag mislukt of onzeker. Je wijziging blijft bewaard.",
    "Échec ou résultat incertain. Votre modification est conservée.",
    "Einstellungsanfrage fehlgeschlagen oder ungewiss. Änderung bleibt erhalten."
  ],
  "Trip archive unavailable.": [
    "Rittenhistoriek niet beschikbaar.",
    "Historique des trajets indisponible.",
    "Fahrtenhistorie nicht verfügbar."
  ],
  "Service details saved in Home Assistant.": [
    "Onderhoudsgegevens bewaard in Home Assistant.",
    "Données d’entretien enregistrées dans Home Assistant.",
    "Servicedaten in Home Assistant gespeichert."
  ],
  "Service details could not be saved or loaded. Check the entries and access.": [
    "Onderhoudsgegevens konden niet worden geladen of bewaard. Controleer invoer en toegang.",
    "Impossible de charger ou enregistrer les données d’entretien. Vérifiez les données et l’accès.",
    "Servicedaten konnten nicht geladen oder gespeichert werden. Eingaben und Zugriff prüfen."
  ],
  "Send {action} to {vehicle} ({control})?": [
    "{action} sturen naar {vehicle} ({control})?",
    "Envoyer {action} à {vehicle} ({control}) ?",
    "{action} an {vehicle} senden ({control})?"
  ],
  "Apply {control} to {vehicle}?": [
    "{control} toepassen op {vehicle}?",
    "Appliquer {control} à {vehicle} ?",
    "{control} für {vehicle} übernehmen?"
  ]
};
class AudiVehiclePanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.vehicles = [];
    this.selected = "";
    this.tab = "Overview";
    this.loading = false;
    this.loaded = false;
    this.busy = new Set();
    this.drafts = new Map();
    this.message = "";
    this.archive = null;
    this.archiveLoading = false;
    this.expanded = new Set();
    this.serviceDraft = null;
    this.serviceBusy = false;
    this.mapCard = null;
    this.mapKey = "";
    this.mapLoading = false;
    this.shadowRoot.addEventListener("click", (event) => this.click(event));
    this.shadowRoot.addEventListener("input", (event) => {
      if (event.target.dataset.serviceField && this.serviceDraft)
        this.serviceDraft[event.target.dataset.serviceField] =
          event.target.value;
      if (event.target.dataset.editEntity)
        this.drafts.set(event.target.dataset.editEntity, event.target.value);
    });
    this.shadowRoot.addEventListener("change", (event) => {
      if (event.target.dataset.editEntity) {
        this.drafts.set(event.target.dataset.editEntity, event.target.value);
      }
      if (event.target.id === "vehicle-select") {
        this.selected = event.target.value;
        this.drafts.clear();
        this.archive = null;
        this.expanded.clear();
        this.serviceDraft = null;
        this.mapCard = null;
        this.mapKey = "";
        this.message = "";
        this.render();
      }
    });
  }
  connectedCallback() {
    if (this._hass && !this.loaded) void this.load();
  }
  set hass(hass) {
    const before = this._hass;
    this._hass = hass;
    if (hass.language !== before?.language && typeof hass.loadBackendTranslation === "function") {
      void hass.loadBackendTranslation("entity", "audiconnect").then(() => this.render()).catch(() => {});
    }
    if (!this.loaded && !this.loading) {
      void this.load();
      return;
    }
    const rows = this.current()?.entities || [];
    if (
      !before ||
      before.language !== hass.language ||
      rows.some((r) => before.states[r.entity_id] !== hass.states[r.entity_id])
    ) {
      const active = this.shadowRoot.activeElement?.dataset;
      if (!active?.editEntity && !active?.serviceField) this.render();
    }
  }
  tr(label) {
    const lang = String(this._hass?.language || "en").split("-")[0].toLowerCase();
    const index = ["nl", "fr", "de"].indexOf(lang);
    return index >= 0 ? PANEL_LABELS[label]?.[index] || label : label;
  }
  qualityLabel(state) {
    return this.tr(quality(state));
  }
  display(state) {
    if (!available(state)) return this.tr(valueText(state));
    const value = this._hass?.formatEntityState?.(state) || valueText({
      ...state, attributes: {...state.attributes, state_is_optimistic:false}
    });
    return (state.attributes?.state_is_optimistic ? this.tr("Requested: ") : "") + value;
  }
  entityLabel(row) {
    const key = row.translation_key;
    const domain = row.key.split(".")[0];
    return (key && this._hass?.localize?.("component.audiconnect.entity." + domain + "." + key + ".name")) || row.name;
  }
  current() {
    return this.vehicles.find((v) => v.device_id === this.selected);
  }
  state(row) {
    return this._hass?.states?.[row.entity_id];
  }
  row(key) {
    return this.current()?.entities.find((r) => r.key === key);
  }
  async load() {
    if (!this._hass || this.loading) return;
    this.loading = true;
    this.render();
    try {
      const result = await this._hass.callWS({
        type: "audiconnect/vehicle/list",
      });
      this.vehicles = result.vehicles || [];
      if (!this.current()) {
        this.selected = this.vehicles[0]?.device_id || "";
        this.archive = null;
      }
      this.message = "";
    } catch {
      this.vehicles = [];
      this.selected = "";
      this.message = "Vehicle list unavailable. Refresh to try again.";
    } finally {
      this.loaded = true;
      this.loading = false;
      this.render();
    }
  }
  async run(row, service) {
    const state = this.state(row);
    if (
      !actionsFor(row, state).some((a) => a.service === service) ||
      this.busy.has(row.entity_id)
    )
      return;
    if (
      !window.confirm(
        "Send " +
          title(service) +
          " to " +
          this.current().name +
          " (" +
          row.name +
          ")?",
      )
    )
      return;
    this.busy.add(row.entity_id);
    const selected = this.selected;
    this.message = "Sending request…";
    this.render();
    try {
      await this._hass.callService(row.key.split(".")[0], service, {
        entity_id: row.entity_id,
      });
      if (this.selected === selected) this.message =
        "Request returned. Check the reported vehicle state; physical execution is not confirmed.";
    } catch {
      if (this.selected === selected) this.message =
        "Request failed or outcome is uncertain. Check vehicle status before trying again.";
    } finally {
      this.busy.delete(row.entity_id);
      this.render();
    }
  }
  async save(row) {
    const s = this.state(row);
    if (!row.control || !s || s.state === "unavailable" || this.busy.has(row.entity_id) ||
        (!available(s) && !row.key.startsWith("climate."))) return;
    const raw = this.drafts.get(row.entity_id);
    const domain = row.key.split(".")[0];
    const attrs = s.attributes || {};
    let service, payload;
    if (domain === "number") {
      if (raw == null || raw === "" || !Number.isFinite(Number(raw))) return;
      const value = Number(raw);
      if (
        !Number.isFinite(attrs.min) ||
        !Number.isFinite(attrs.max) ||
        value < attrs.min ||
        value > attrs.max
      ) {
        this.message = "Choose a value within the available range.";
        this.render();
        return;
      }
      service = "set_value";
      payload = { value };
    } else if (
      domain === "climate" &&
      Number(attrs.supported_features) & 1 &&
      raw != null &&
      raw !== "" &&
      Number.isFinite(Number(raw)) &&
      Number.isFinite(attrs.min_temp) &&
      Number.isFinite(attrs.max_temp) &&
      Number(raw) >= attrs.min_temp &&
      Number(raw) <= attrs.max_temp
    ) {
      service = "set_temperature";
      payload = { temperature: Number(raw) };
    } else if (
      domain === "select" &&
      Array.isArray(attrs.options) &&
      attrs.options.includes(raw)
    ) {
      service = "select_option";
      payload = { option: raw };
    } else return;
    if (
      !window.confirm("Apply " + row.name + " to " + this.current().name + "?")
    )
      return;
    this.busy.add(row.entity_id);
    const selected = this.selected;
    this.render();
    try {
      await this._hass.callService(domain, service, {
        entity_id: row.entity_id,
        ...payload,
      });
      this.drafts.delete(row.entity_id);
      if (this.selected === selected) this.message =
        "Settings request returned. Check the reported value before relying on the change.";
    } catch {
      if (this.selected === selected) this.message =
        "Settings request failed or is uncertain. Your edit is retained.";
    } finally {
      this.busy.delete(row.entity_id);
      this.render();
    }
  }
  async trips(offset = 0, exportAll = false) {
    const row = this.row("sensor.trip_history");
    if (!row || this.archiveLoading) return;
    const selected = this.selected;
    this.archiveLoading = true;
    this.render();
    try {
      const result = await this._hass.callWS({
        type: "audiconnect/vehicle/trips",
        entity_id: row.entity_id,
        offset,
        limit: 25,
        export: exportAll,
      });
      if (this.selected !== selected) return;
      if (exportAll) {
        const url = URL.createObjectURL(
          new Blob([JSON.stringify(result, null, 2)], {
            type: "application/json",
          }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = "audi-trip-history.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else this.archive = result;
    } catch {
      if (this.selected === selected)
        this.message = "Trip archive unavailable.";
    } finally {
      this.archiveLoading = false;
      this.render();
    }
  }
  click(event) {
    const button = event.target.closest?.("button");
    if (!button || button.disabled) return;
    const data = button.dataset;
    if (data.expand !== undefined) {
      if (this.expanded.has(this.tab)) this.expanded.delete(this.tab);
      else this.expanded.add(this.tab);
      this.render();
      return;
    }
    if (data.tab && TABS.includes(data.tab) && this.hasTab(data.tab)) {
      this.tab = data.tab;
      this.message = "";
      this.render();
      if (
        this.tab === "Trips & Consumption" &&
        !this.archive &&
        this.row("sensor.trip_history")
      )
        void this.trips();
      return;
    }
    if (data.serviceEdit !== undefined) {
      void this.serviceDetails();
      return;
    }
    if (data.serviceSave !== undefined) {
      void this.serviceDetails(true);
      return;
    }
    if (data.serviceCancel !== undefined) {
      this.serviceDraft = null;
      this.render();
      return;
    }
    if (data.refresh !== undefined) {
      void this.load();
      return;
    }
    if (data.trips !== undefined) {
      void this.trips(Number(data.trips));
      return;
    }
    if (data.export !== undefined) {
      void this.trips(0, true);
      return;
    }
    const row = this.current()?.entities.find(
      (r) => r.entity_id === data.entity,
    );
    if (!row) return;
    if (data.service) {
      void this.run(row, data.service);
      return;
    }
    if (data.save !== undefined) {
      void this.save(row);
      return;
    }
    if (data.details !== undefined)
      this.dispatchEvent(
        new CustomEvent("hass-more-info", {
          detail: { entityId: row.entity_id },
          bubbles: true,
          composed: true,
        }),
      );
  }
  hasTab(tab) {
    if (tab === "Charging")
      return (this.current()?.entities || []).some(
        (row) =>
          GROUPS.Charging.test(row.key) &&
          ![
            "sensor.range",
            "sensor.hybrid_range",
            "sensor.primary_engine_range",
            "sensor.secondary_engine_range",
            "sensor.primary_engine_range_percent",
            "sensor.secondary_engine_range_percent",
          ].includes(row.key),
      );
    return (
      ["Overview", "Vehicle & Documents", "Settings"].includes(tab) ||
      (this.current()?.entities || []).some((row) => GROUPS[tab]?.test(row.key))
    );
  }
  ordered(rows, keys) {
    return keys.flatMap((key) => rows.filter((row) => row.key === key));
  }
  section(label, rows, className = "grid") {
    return rows.length
      ? "<section><h2>" +
          esc(this.tr(label)) +
          '</h2><div class="' +
          className +
          '">' +
          rows
            .map((row) => this.tile(row, className === "grid glance"))
            .join("") +
          "</div></section>"
      : "";
  }
  reading(key) {
    const row = this.row(key);
    return row ? this.state(row) : undefined;
  }
  roleRange(role) {
    const fuels = ["gasoline", "diesel", "petrol", "cng", "lpg"];
    const slots = ["primary", "secondary"].filter((slot) => {
      const type = this.reading("sensor." + slot + "_engine_type");
      return (
        available(type) &&
        (role === "electric"
          ? type.state === "electric"
          : fuels.includes(type.state))
      );
    });
    if (slots.length !== 1) return undefined;
    const range = this.reading("sensor." + slots[0] + "_engine_range");
    return available(range) ? range : undefined;
  }
  energyCards() {
    const cards = [
      ["sensor.state_of_charge", "Battery", "electric", "mdi:battery-charging"],
      ["sensor.tank_level", "Fuel", "fuel", "mdi:gas-station"],
    ];
    const html = cards
      .filter(([key]) => this.row(key))
      .map(([key, label, role, icon]) => {
        const state = this.reading(key);
        const range = this.roleRange(role);
        const n = Number(state?.state);
        const pct =
          available(state) &&
          state.attributes?.unit_of_measurement === "%" &&
          Number.isFinite(n) &&
          n >= 0 &&
          n <= 100;
        return (
          '<article class="energy ' +
          role +
          '"><span class="label"><ha-icon icon="' +
          icon +
          '"></ha-icon> ' +
          esc(this.tr(label)) +
          "</span><strong>" +
          esc(this.display(state)) +
          "</strong>" +
          (pct
            ? '<div class="meter"><span style="width:' + n + '%"></span></div>'
            : "") +
          (range
            ? "<small>" +
              esc(this.display(range)) +
              " " +
              role +
              " range" +
              (this.qualityLabel(range) ? " · " + esc(this.qualityLabel(range)) : "") +
              "</small>"
            : "") +
          (this.qualityLabel(state) ? "<small>" + esc(this.qualityLabel(state)) + "</small>" : "") +
          "</article>"
        );
      })
      .join("");
    const range = this.reading("sensor.range");
    return (
      (html ? '<div class="energy-grid">' + html + "</div>" : "") +
      (available(range)
        ? '<p class="total-range">' + esc(this.tr("Total range")) + " · " +
          esc(this.display(range)) +
          (this.qualityLabel(range) ? " · " + esc(this.qualityLabel(range)) : "") +
          "</p>"
        : "")
    );
  }
  homeActions() {
    const link = (tab, label, icon) =>
      this.hasTab(tab)
        ? '<button data-tab="' +
          esc(tab) +
          '"><ha-icon icon="' +
          icon +
          '"></ha-icon>' +
          esc(this.tr(label)) +
          "</button>"
        : "";
    const button = (row, action, icon, label) =>
      row && action
        ? '<button data-entity="' +
          esc(row.entity_id) +
          '" data-service="' +
          esc(action.service) +
          '" ' +
          (this.busy.has(row.entity_id) ? "disabled" : "") +
          '><ha-icon icon="' +
          icon +
          '"></ha-icon>' +
          esc(this.tr(label)) +
          "</button>"
        : "";
    const lock = this.row("lock.lock");
    const state = lock && this.state(lock);
    const lockAction =
      lock &&
      available(state) &&
      !state.attributes?.state_is_optimistic &&
      state.attributes?.state_source === "vehicle"
        ? actionsFor(lock, state).find(
            (action) =>
              action.service ===
              (state.state === "locked"
                ? "unlock"
                : state.state === "unlocked"
                  ? "lock"
                  : ""),
          )
        : undefined;
    const flash = this.row("button.flash_lights");
    const flashAction =
      flash &&
      actionsFor(flash, this.state(flash)).find(
        (action) => action.service === "press",
      );
    const content =
      link("Charging", "Charge", "mdi:ev-plug-type2") +
      link("Climate", "Climate", "mdi:fan") +
      (lockAction
        ? button(lock, lockAction, "mdi:lock-outline", lockAction.label)
        : link("Access & Security", "Access", "mdi:lock-outline")) +
      button(flash, flashAction, "mdi:lightbulb-outline", "Flash");
    return content
      ? ('<section><h2>' + esc(this.tr("Quick actions")) + '</h2><div class="shortcuts">') +
          content +
          "</div></section>"
      : "";
  }
  statusRows() {
    const entries = [
      ["sensor.door_status", "Doors", "mdi:car-door", "Access & Security"],
      ["sensor.window_status", "Windows", "mdi:car-door", "Access & Security"],
      ["lock.lock", "Lock", "mdi:lock-outline", "Access & Security"],
      ["sensor.charging_state", "Charging", "mdi:ev-plug-type2", "Charging"],
      ["sensor.climatisation_state", "Climate", "mdi:fan", "Climate"],
      ["sensor.parked_in", "Location", "mdi:map-marker-outline", "Location"],
      ["sensor.mileage", "Odometer", "mdi:gauge", "Vehicle & Documents"],
    ];
    const rows = entries
      .filter(([key]) => this.row(key))
      .map(([key, label, icon, tab]) => {
        const state = this.reading(key);
        return (
          '<button class="status-row" data-tab="' +
          esc(tab) +
          '"><ha-icon icon="' +
          icon +
          '"></ha-icon><span>' +
          esc(this.tr(label)) +
          '</span><span class="status-value">' +
          esc(this.display(state)) +
          (this.qualityLabel(state) ? "<small>" + esc(this.qualityLabel(state)) + "</small>" : "") +
          '</span><ha-icon icon="mdi:chevron-right"></ha-icon></button>'
        );
      })
      .join("");
    const service = this.reading("sensor.service_overview");
    const serviceHtml = this.row("sensor.service_overview")
      ? ('<section class="status-card"><h2>' + esc(this.tr("Service & maintenance")) + '</h2><button class="status-row" data-tab="Service &amp; Health"><ha-icon icon="mdi:wrench-outline"></ha-icon><span>' + esc(this.tr("Maintenance")) + '</span><span class="status-value">') +
        esc(this.display(service)) +
        '</span><ha-icon icon="mdi:chevron-right"></ha-icon></button></section>'
      : "";
    return (
      (rows
        ? ('<section class="status-card"><h2>' + esc(this.tr("Vehicle status")) + '</h2>') +
          rows +
          "</section>"
        : "") + serviceHtml
    );
  }
  editor(row, s) {
    if (!row.control || !s || s.state === "unavailable" ||
        (!available(s) && !row.key.startsWith("climate."))) return "";
    const attrs = s.attributes || {};
    const value =
      this.drafts.get(row.entity_id) ??
      (row.key.startsWith("climate.") ? (attrs.temperature ?? "") : s.state);
    const id = esc(row.entity_id);
    const disabled = this.busy.has(row.entity_id) ? "disabled" : "";
    let field = "";
    if (
      row.key.startsWith("number.") &&
      Number.isFinite(attrs.min) &&
      Number.isFinite(attrs.max)
    ) {
      field =
        '<input type="number" aria-label="' +
        esc(this.entityLabel(row)) +
        '" data-edit-entity="' +
        id +
        '" min="' +
        esc(attrs.min) +
        '" max="' +
        esc(attrs.max) +
        '" step="' +
        esc(attrs.step ?? "any") +
        '" value="' +
        esc(value) +
        '" ' +
        disabled +
        ">";
    } else if (
      row.key.startsWith("climate.") &&
      Number(attrs.supported_features) & 1 &&
      Number.isFinite(attrs.min_temp) &&
      Number.isFinite(attrs.max_temp)
    ) {
      field =
        ('<input type="number" aria-label="' + esc(this.tr("Target temperature")) + '" data-edit-entity="') +
        id +
        '" min="' +
        esc(attrs.min_temp) +
        '" max="' +
        esc(attrs.max_temp) +
        '" step="' +
        esc(attrs.target_temp_step ?? "any") +
        '" value="' +
        esc(value) +
        '" ' +
        disabled +
        ">";
    } else if (
      row.key.startsWith("select.") &&
      Array.isArray(attrs.options) &&
      attrs.options.length
    ) {
      field =
        '<select aria-label="' +
        esc(this.entityLabel(row)) +
        '" data-edit-entity="' +
        id +
        '" ' +
        disabled +
        ">" +
        attrs.options
          .map(
            (o) =>
              '<option value="' +
              esc(o) +
              '" ' +
              (o === value ? "selected" : "") +
              ">" +
              esc(this.tr(title(o))) +
              "</option>",
          )
          .join("") +
        "</select>";
    }
    return field
      ? '<div class="editor">' +
          field +
          '<button data-entity="' +
          id +
          '" data-save ' +
          disabled +
          (">" + esc(this.tr("Apply")) + "</button></div>")
      : "";
  }
  tile(row, compact = false) {
    const s = this.state(row);
    const a = s?.attributes || {};
    const q = this.qualityLabel(s);
    const actions = actionsFor(row, s);
    const control =
      row.control && /^(number|select|climate|switch|lock)\./.test(row.key);
    const button = row.key.startsWith("button.");
    const busy = this.busy.has(row.entity_id);
    const command =
      a.command_outcome || a.last_command_outcome || a.command_status;
    let detail = q;
    if (a.vehicle_captured) {
      const stamp = new Date(a.vehicle_captured);
      if (!Number.isNaN(stamp.getTime()))
        detail += (detail ? " · " : "") + stamp.toLocaleString();
    }
    const controls = actions
      .map(
        (x) =>
          '<button class="action" data-entity="' +
          esc(row.entity_id) +
          '" data-service="' +
          esc(x.service) +
          '" ' +
          (busy ? "disabled" : "") +
          ">" +
          esc(this.tr(x.label)) +
          "</button>",
      )
      .join("");
    return (
      '<article class="tile"><span class="label">' +
      esc(this.entityLabel(row)) +
      "</span>" +
      (!button
        ? "<strong>" + esc(this.display(s)) + "</strong>"
        : "<strong>" +
          esc(this.tr(actions.length ? "Available" : "Unavailable")) +
          "</strong>") +
      (detail ? "<small>" + esc(detail) + "</small>" : "") +
      (available(s) &&
      a.unit_of_measurement === "%" &&
      Number.isFinite(Number(s.state)) &&
      Number(s.state) >= 0 &&
      Number(s.state) <= 100
        ? '<div class="meter" role="img" aria-label="' +
          esc(s.state) +
          ' percent"><span style="width:' +
          Number(s.state) +
          '%"></span></div>'
        : "") +
      (row.key === "sensor.service_overview"
        ? ["next_appointment_local", "warranty_expiry_local"]
            .filter((k) => a[k])
            .map(
              (k) => "<small>" + esc(title(k)) + ": " + esc(a[k]) + "</small>",
            )
            .join("")
        : "") +
      (command && typeof command === "string"
        ? "<small>" +
          esc(this.tr(
            {
              pending: "Request pending",
              accepted_unconfirmed: "Request accepted · awaiting vehicle",
              backend_completed: "Audi reports completion · check vehicle",
              verified: "Matching vehicle observation",
              rejected: "Request rejected",
              uncertain: "Outcome uncertain · check before retrying",
            }[command] || "Check request status",
          )) +
          "</small>"
        : "") +
      this.editor(row, s) +
      '<div class="actions">' +
      controls +
      (compact && !control
        ? ""
        : '<button data-entity="' +
          esc(row.entity_id) +
          '" data-details>' +
          esc(this.tr(control ? "Control / edit" : "Details")) +
          "</button>") +
      "</div></article>"
    );
  }
  async serviceDetails(save = false) {
    const row = this.row("sensor.local_dealer");
    if (
      !row ||
      !this._hass?.user?.is_admin ||
      this.serviceBusy ||
      (save && !this.serviceDraft)
    )
      return;
    const selected = this.selected;
    this.serviceBusy = true;
    this.render();
    try {
      const result = await this._hass.callWS({
        type: "audiconnect/vehicle/service_details",
        entity_id: row.entity_id,
        ...(save ? { updates: { ...this.serviceDraft } } : {}),
      });
      if (this.selected !== selected) return;
      this.serviceDraft = { ...result.settings };
      if (save) this.message = "Service details saved in Home Assistant.";
    } catch {
      if (this.selected === selected)
        this.message =
          "Service details could not be saved or loaded. Check the entries and access.";
    } finally {
      this.serviceBusy = false;
      this.render();
    }
  }
  configurationURL() {
    const entry = this.current()?.configuration_entry;
    return "/config/integrations/integration/audiconnect" + (typeof entry === "string" && entry ? "#config_entry=" + encodeURIComponent(entry) : "");
  }
  serviceHTML() {
    if (!this.row("sensor.local_dealer") || !this._hass?.user?.is_admin)
      return "";
    const fields = [
      ["dealer_name", "Dealer"],
      ["dealer_city", "City"],
      ["dealer_address", "Address"],
      ["dealer_phone", "Phone"],
      ["dealer_website", "Website"],
      ["next_service_date", "Next appointment"],
      ["warranty_expiry", "Warranty expiry"],
    ];
    return (
      ('<section class="status-card"><h2>' + esc(this.tr("Service preferences")) + '</h2><p class="muted">' + esc(this.tr("Your local information, not manufacturer records.")) + '</p>') +
      (this.serviceDraft
        ? '<div class="service-form">' +
          fields
            .map(
              ([key, label]) =>
                "<label>" +
                esc(this.tr(label)) +
                '<input maxlength="255" type="' +
                (key.endsWith("_date") || key === "warranty_expiry"
                  ? "date"
                  : "text") +
                '" data-service-field="' +
                key +
                '" value="' +
                esc(this.serviceDraft[key] || "") +
                '"></label>',
            )
            .join("") +
          '</div><div class="actions"><button class="action" data-service-save ' +
          (this.serviceBusy ? "disabled" : "") +
          (">" + esc(this.tr("Save details")) + "</button><button data-service-cancel ") +
          (this.serviceBusy ? "disabled" : "") +
          (">" + esc(this.tr("Close")) + "</button></div>")
        : "<button data-service-edit " +
          (this.serviceBusy ? "disabled" : "") +
          (">" + esc(this.tr("Edit service details")) + "</button>")) +
      "</section>"
    );
  }
  climatePanel(row) {
    const state = this.state(row);
    const a = state?.attributes || {};
    const temp =
      typeof a.temperature === "number" && Number.isFinite(a.temperature)
        ? a.temperature
        : null;
    const unit =
      a.temperature_unit ||
      this._hass?.config?.unit_system?.temperature ||
      "°C";
    const targetSource = a.target_temperature_source === "local_pending" ? "Local preference · applied on next start" : a.target_temperature_source === "optimistic" ? "Requested temperature · awaiting vehicle" : a.target_temperature_source === "last_known_vehicle" ? "Last reported target" : "";
    const source = a.state_is_optimistic
      ? "Requested · awaiting vehicle"
      : this.qualityLabel(state);
    const actions = actionsFor(row, state);
    const id = esc(row.entity_id);
    const busy = this.busy.has(row.entity_id) ? "disabled" : "";
    const dial =
      temp !== null &&
      Number.isFinite(a.min_temp) &&
      Number.isFinite(a.max_temp) &&
      a.max_temp > a.min_temp
        ? ('<svg viewBox="0 0 200 130" role="img" aria-label="' + esc(this.tr("Target temperature")) + '"><path d="M24 113 A80 80 0 1 1 176 113" fill="none" stroke="var(--divider-color)" stroke-width="10" stroke-linecap="round"/><path d="M24 113 A80 80 0 1 1 176 113" fill="none" stroke="var(--primary-color)" stroke-width="10" stroke-linecap="round" pathLength="100" stroke-dasharray="') +
          Math.max(
            0,
            Math.min(
              100,
              (100 * (temp - a.min_temp)) / (a.max_temp - a.min_temp),
            ),
          ) +
          ' 100"/><text x="100" y="82" text-anchor="middle" fill="currentColor" font-size="32" font-weight="600">' +
          esc(temp) +
          '°</text><text x="100" y="104" text-anchor="middle" fill="currentColor" font-size="11">' +
          esc(unit) +
          "</text></svg>"
        : ('<strong class="climate-unknown">' + esc(this.tr("Target temperature unavailable")) + '</strong>');
    return (
      ('<section class="status-card climate-panel"><h2>' + esc(this.tr("Cabin climate")) + '</h2>') +
      dial +
      (targetSource ? "<p class=\"muted\">" + esc(this.tr(targetSource)) + "</p>" : "") +
      "<p>" +
      esc(this.display(state)) +
      (source ? " · " + esc(this.tr(source)) : "") +
      "</p>" +
      '<div class="actions">' +
      actions
        .map(
          (action) =>
            '<button class="action" data-entity="' +
            id +
            '" data-service="' +
            esc(action.service) +
            '" ' +
            busy +
            ">" +
            esc(this.tr(action.label)) +
            "</button>",
        )
        .join("") +
      "</div>" +
      this.editor(row, state) +
      '<button data-entity="' +
      id +
      ('" data-details>' + esc(this.tr("Climate details")) + '</button></section>')
    );
  }
  chargingPanel() {
    const battery = this.reading("sensor.state_of_charge");
    const state = this.reading("sensor.charging_state");
    const plug = this.reading("binary_sensor.plug_state");
    const power = this.reading("sensor.charging_power");
    const eta = this.reading("sensor.remaining_charging_time");
    const complete = this.reading("sensor.charging_complete_time");
    const control = this.row("switch.charging");
    const candidates =
      control && actionsFor(control, this.state(control)).length
        ? [control]
        : ["button.start_charging_modern", "button.stop_charging_modern"]
            .map((key) => this.row(key))
            .filter(Boolean);
    const actions = candidates
      .flatMap((row) =>
        actionsFor(row, this.state(row)).map(
          (action) =>
            '<button class="action" data-entity="' +
            esc(row.entity_id) +
            '" data-service="' +
            esc(action.service) +
            '" ' +
            (this.busy.has(row.entity_id) ? "disabled" : "") +
            ">" +
            esc(
              row.key === "button.start_charging_modern"
                ? "Start charging"
                : row.key === "button.stop_charging_modern"
                  ? "Stop charging"
                  : action.label,
            ) +
            "</button>",
        ),
      )
      .join("");
    const n = Number(battery?.state);
    const pct =
      available(battery) &&
      battery.attributes?.unit_of_measurement === "%" &&
      Number.isFinite(n) &&
      n >= 0 &&
      n <= 100;
    const fields = [
      ["Charging status", state],
      ["Plug", plug],
      ["Charging power", power],
      ["Time remaining", eta],
      ["Estimated completion", complete],
    ].filter(([, s]) => s);
    return (
      ('<section class="status-card charge-panel"><h2>' + esc(this.tr("Charging")) + '</h2>') +
      (battery
        ? '<div class="charge-level"><strong>' +
          esc(this.display(battery)) +
          "</strong>" +
          (this.qualityLabel(battery)
            ? "<small>" + esc(this.qualityLabel(battery)) + "</small>"
            : "") +
          (pct
            ? '<div class="meter"><span style="width:' + n + '%"></span></div>'
            : "") +
          "</div>"
        : "") +
      fields
        .map(
          ([label, s]) =>
            '<div class="status-row"><span>' +
            esc(this.tr(label)) +
            '</span><span class="status-value">' +
            esc(this.display(s)) +
            (this.qualityLabel(s) ? "<small>" + esc(this.qualityLabel(s)) + "</small>" : "") +
            "</span></div>",
        )
        .join("") +
      (actions ? '<div class="actions">' + actions + "</div>" : "") +
      "</section>"
    );
  }
  ownershipHTML() {
    const model = this.reading("sensor.model");
    const classification = this.reading("sensor.car_type");
    const envelope =
      model?.attributes?.connected_services ||
      classification?.attributes?.connected_services;
    const list = envelope?.data?.items;
    if (!Array.isArray(list)) return "";
    return (
      ('<section class="status-card"><h2>' + esc(this.tr("Connected services")) + '</h2><p class="muted">Reported by Audi · ') +
      esc(
        this.qualityLabel({ state: "reported", attributes: envelope }) ||
          this.tr("Capture time unknown"),
      ) +
      "</p>" +
      list
        .map(
          (service) =>
            '<div class="status-row"><span>' +
            esc(title(service.id)) +
            '</span><span class="status-value">' +
            (service.expiration_date
              ? esc(this.tr("Expires")) + " " + esc(service.expiration_date.slice(0, 10))
              : esc(this.tr("Expiry not reported"))) +
            "</span></div>",
        )
        .join("") +
      (list.length ? "" : ("<p>" + esc(this.tr("No service records returned.")) + "</p>")) +
      "</section>"
    );
  }
  healthHTML() {
    const envelope = this.reading("sensor.service_overview")?.attributes
      ?.health_warning_evidence;
    if (!envelope?.data) return "";
    const data = envelope.data;
    const warningRows = Array.isArray(data.warnings?.items)
      ? data.warnings.items
      : [];
    const campaigns = Array.isArray(data.campaigns?.items)
      ? data.campaigns.items
      : [];
    const rows = [...warningRows, ...campaigns]
      .map(
        (row) =>
          '<div class="status-row"><span>' +
          esc(
            row.text ||
              title(row.type || row.category || "Reported vehicle notice"),
          ) +
          '</span><span class="status-value">' +
          esc(row.occurred_at || "") +
          "</span></div>",
      )
      .join("");
    return (
      ('<section class="status-card"><h2>' + esc(this.tr("Vehicle health & notices")) + '</h2><p class="muted">') +
      esc(
        this.qualityLabel({ state: "reported", attributes: envelope }) ||
          this.tr("Capture time unknown"),
      ) +
      "</p>" +
      (data.tyre_warning_reported === true
        ? ('<p class="attention">' + esc(this.tr("Tyre warning reported by Audi.")) + '</p>')
        : "") +
      (rows ||
        ("<p>" + esc(this.tr("No specific warning was returned. This does not establish that the vehicle has no faults or recalls.")) + "</p>")) +
      "</section>"
    );
  }
  timersHTML() {
    const groups =
      this.tab === "Charging"
        ? [
            [
              "sensor.charging_timer_enabled_count",
              "charging_timers",
              "Charging schedules",
            ],
            [
              "sensor.charging_state",
              "departure_charging_timers",
              "Departure schedules",
            ],
          ]
        : [
            ["climate.climatisation", "climate_timers", "Climate schedules"],
            [
              "climate.climatisation",
              "departure_climate_timers",
              "Departure schedules",
            ],
            [
              "climate.climatisation",
              "ventilation_timers",
              "Ventilation schedules",
            ],
          ];
    return groups
      .map(([key, detail, label]) => {
        const state = this.reading(key);
        const envelope = state?.attributes?.[detail];
        const list = envelope?.data?.items;
        if (!Array.isArray(list)) return "";
        const content = list
          .map((timer) => {
            const time =
              timer.departure_datetime_local ||
              timer.target_datetime_local ||
              timer.start_datetime_local ||
              timer.departure_time_local ||
              timer.target_time_local ||
              timer.start_time_local ||
              timer.target_datetime ||
              timer.start_datetime;
            const days =
              timer.recurring_on &&
              Object.keys(timer.recurring_on).filter(
                (day) => timer.recurring_on[day] === true,
              );
            return (
              '<div class="status-row"><span>' +
              esc(time || this.tr("Time not reported")) +
              (days?.length
                ? "<small>" + esc(days.join(", ")) + "</small>"
                : "") +
              '</span><span class="status-value">' +
              (timer.enabled === true
                ? "Enabled"
                : timer.enabled === false
                  ? "Disabled"
                  : "Unknown") +
              "</span></div>"
            );
          })
          .join("");
        return (
          '<section class="status-card"><h2>' +
          esc(this.tr(label)) +
          '</h2><p class="muted">' +
          esc(
            this.qualityLabel({ state: "reported", attributes: envelope }) ||
              "Reported schedule",
          ) +
          " · " + esc(this.tr("Read-only vehicle schedule")) + "</p>" +
          (content || (envelope.data.received_count > 0 ? ("<p>" + esc(this.tr("Schedules were returned but could not be interpreted.")) + "</p>") : ("<p>" + esc(this.tr("No schedules reported in this response.")) + "</p>"))) +
          "</section>"
        );
      })
      .join("");
  }
  locationHTML() {
    const row = this.row("device_tracker.position");
    if (!row) return "";
    const state = this.state(row);
    const coordinates = state?.attributes;
    const valid =
      available(state) &&
      typeof coordinates?.latitude === "number" &&
      Number.isFinite(coordinates.latitude) &&
      Math.abs(coordinates.latitude) <= 90 &&
      typeof coordinates.longitude === "number" &&
      Number.isFinite(coordinates.longitude) &&
      Math.abs(coordinates.longitude) <= 180;
    return (
      ('<section class="status-card"><h2>' + esc(this.tr("Last reported parking position")) + '</h2>') +
      '<p class="muted">Not live driving GPS. ' +
      esc(this.qualityLabel(state)) +
      "</p>" +
      (valid
        ? '<div id="parking-map"></div><button data-entity="' +
          esc(row.entity_id) +
          ('" data-details>' + esc(this.tr("Open parking map")) + '</button>')
        : ("<p>" + esc(this.tr("Parking position unavailable.")) + "</p>")) +
      "</section>"
    );
  }
  async mountMap() {
    const host = this.shadowRoot.getElementById?.("parking-map");
    const row = this.row("device_tracker.position");
    if (
      !host ||
      !row ||
      this.tab !== "Location" ||
      typeof window.loadCardHelpers !== "function"
    )
      return;
    const key = row.entity_id;
    if (this.mapCard && this.mapKey === key) {
      this.mapCard.hass = this._hass;
      host.append(this.mapCard);
      return;
    }
    if (this.mapLoading) return;
    this.mapLoading = true;
    try {
      const helpers = await window.loadCardHelpers();
      if (
        this.tab !== "Location" ||
        this.row("device_tracker.position")?.entity_id !== key
      )
        return;
      const card = helpers.createCardElement({
        type: "map",
        entities: [key],
        hours_to_show: 0,
        default_zoom: 15,
      });
      card.hass = this._hass;
      this.mapCard = card;
      this.mapKey = key;
      this.shadowRoot.getElementById?.("parking-map")?.append(card);
    } catch {
      // Native more-info remains available; do not send coordinates to another provider.
    } finally {
      this.mapLoading = false;
    }
  }
  tripChart(trips) {
    const values = trips
      .filter(
        (trip) =>
          typeof trip.mileage === "number" &&
          Number.isFinite(trip.mileage) &&
          trip.mileage >= 0,
      )
      .slice(0, 12)
      .reverse();
    if (!values.length) return "";
    const max = Math.max(1, ...values.map((trip) => trip.mileage));
    return (
      ('<div class="trip-chart" aria-label="' + esc(this.tr("Distance per recorded trip")) + '">') +
      values
        .map(
          (trip) =>
            "<div><small>" +
            esc(new Date(trip.timestamp).toLocaleDateString()) +
            '</small><div class="meter"><span style="width:' +
            (100 * trip.mileage) / max +
            '%"></span></div><span>' +
            esc(trip.mileage) +
            " km</span></div>",
        )
        .join("") +
      "</div>"
    );
  }
  archiveHTML() {
    const row = this.row("sensor.trip_history");
    if (!row) return "";
    const data = this.archive;
    let html =
      ('<section><h2>' + esc(this.tr("Observed trip archive")) + '</h2><p class="muted">' + esc(this.tr("Recorded trips only; not a complete lifetime history.")) + '</p><div class="actions">') +
      '<button data-trips="0" ' +
      (this.archiveLoading ? "disabled" : "") +
      (">" + esc(this.tr("Load latest")) + "</button>") +
      "<button data-export " +
      (this.archiveLoading ? "disabled" : "") +
      (">" + esc(this.tr("Export JSON")) + "</button></div>");
    if (data) {
      html +=
        "<p>" +
        esc(data.total) +
        " archived records</p>" +
        this.tripChart(data.trips || []) +
        ('<div class="table"><table><thead><tr><th>' + esc(this.tr("Date")) + '</th><th>' + esc(this.tr("Distance")) + '</th><th>' + esc(this.tr("Electric")) + '</th><th>' + esc(this.tr("Fuel")) + '</th></tr></thead><tbody>');
      for (const trip of data.trips || [])
        html +=
          "<tr><td>" +
          esc(new Date(trip.timestamp).toLocaleString()) +
          "</td><td>" +
          esc(trip.mileage == null ? "—" : trip.mileage + " km") +
          "</td><td>" +
          esc(
            trip.totalElectricConsumption == null
              ? "—"
              : trip.totalElectricConsumption + " kWh",
          ) +
          "</td><td>" +
          esc(
            trip.totalFuelConsumption == null
              ? "—"
              : trip.totalFuelConsumption + " L",
          ) +
          "</td></tr>";
      html +=
        '</tbody></table></div><div class="actions">' +
        (data.offset > 0
          ? '<button data-trips="' +
            Math.max(0, data.offset - 25) +
            ('">' + esc(this.tr("Previous")) + '</button>')
          : "") +
        (data.offset + 25 < data.total
          ? '<button data-trips="' + (data.offset + 25) + ('">' + esc(this.tr("Next")) + '</button>')
          : "") +
        "</div>";
    }
    return html + "</section>";
  }
  render() {
    if (!this.shadowRoot) return;
    const vehicle = this.current();
    const all = vehicle?.entities || [];
    const model = this.row("sensor.model");
    const modelState = model && this.state(model);
    const attrs = modelState?.attributes || {};
    const image = available(modelState)
      ? imageURL(attrs.vehicle_image_url)
      : "";
    const freshness = this.row("sensor.vehicle_data_freshness");
    const age = this.row("sensor.vehicle_data_age");
    if (
      vehicle &&
      !["Overview", "Vehicle & Documents", "Settings"].includes(this.tab) &&
      !this.hasTab(this.tab)
    )
      this.tab = "Overview";
    const rows =
      this.tab === "Overview"
        ? all.filter((r) => OVERVIEW.includes(r.key) || QUICK.includes(r.key))
        : all.filter((r) => GROUPS[this.tab]?.test(r.key));
    const nav = TABS.filter((tab) => tab !== "Settings" && this.hasTab(tab))
      .map(
        (tab) =>
          '<button data-tab="' +
          esc(tab) +
          '" aria-pressed="' +
          (tab === this.tab) +
          '">' +
          esc(this.tr(TAB_LABEL[tab] || tab)) +
          "</button>",
      )
      .join("");
    const selector =
      ('<select id="vehicle-select" aria-label="' + esc(this.tr("Vehicle")) + '">') +
      this.vehicles
        .map(
          (v) =>
            '<option value="' +
            esc(v.device_id) +
            '" ' +
            (v.device_id === this.selected ? "selected" : "") +
            ">" +
            esc(v.name) +
            "</option>",
        )
        .join("") +
      "</select>";
    let body = "";
    if (vehicle) {
      const lockState = this.reading("lock.lock");
      const moving = this.reading("binary_sensor.is_moving");
      const lockLabel = available(lockState) ? this.display(lockState) : "";
      const movingLabel =
        available(moving) &&
        moving.attributes?.vehicle_freshness === "fresh" &&
        moving.state === "off"
          ? this.tr("Parked")
          : "";
      const status = [movingLabel, lockLabel].filter(Boolean).join(" · ");
      body =
        '<section class="hero"><div class="hero-head"><div><h1>' +
        esc(available(modelState) ? this.display(modelState) : vehicle.name) +
        "</h1><p>" +
        esc(
          [attrs.model_year, attrs.vehicle_type && title(attrs.vehicle_type)]
            .filter(Boolean)
            .join(" · "),
        ) +
        "</p>" +
        (status
          ? '<p class="hero-status">' +
            esc(status) +
            (lockLabel && this.qualityLabel(lockState)
              ? " · " + esc(this.qualityLabel(lockState))
              : "") +
            "</p>"
          : "") +
        "</div>" +
        selector +
        "</div>" +
        (this.tab === "Overview" && image
          ? '<div class="vehicle-picture"><img referrerpolicy="no-referrer" alt="Manufacturer vehicle image" src="' +
            esc(image) +
            '"></div>'
          : "") +
        '<div class="hero-footer"><span>' + esc(this.tr("Vehicle data")) + " · " +
        esc(
          freshness ? this.display(this.state(freshness)) : this.tr("Freshness unknown"),
        ) +
        (age && available(this.state(age))
          ? " · " + esc(this.display(this.state(age)))
          : "") +
        ('</span><button data-refresh aria-label="' + esc(this.tr("Refresh view")) + '" title="' + esc(this.tr("Refresh view")) + '" ') +
        (this.loading ? "disabled" : "") +
        '><ha-icon icon="mdi:refresh"></ha-icon></button></div></section>' +
        ('<nav aria-label="' + esc(this.tr("Vehicle functions")) + '">') +
        nav +
        "</nav>";
      const primary = this.ordered(rows, PRIMARY[this.tab] || []);
      const used = new Set(primary.map((row) => row.entity_id));
      if (this.tab === "Overview") {
        body += this.energyCards() + this.homeActions() + this.statusRows();
        used.clear();
        for (const row of rows)
          if (
            [
              "sensor.state_of_charge",
              "sensor.tank_level",
              "sensor.range",
              "sensor.door_status",
              "sensor.window_status",
              "sensor.charging_state",
              "sensor.climatisation_state",
              "sensor.parked_in",
              "sensor.mileage",
              "sensor.service_overview",
              "sensor.vehicle_data_freshness",
              "sensor.vehicle_data_age",
            ].includes(row.key)
          )
            used.add(row.entity_id);
      } else {
        if (this.tab === "Charging") {
          body += this.chargingPanel();
          for (const row of rows)
            if (
              [
                "sensor.state_of_charge",
                "sensor.charging_state",
                "binary_sensor.plug_state",
                "sensor.charging_power",
                "sensor.remaining_charging_time",
                "sensor.charging_complete_time",
                "switch.charging",
                "button.start_charging_modern",
                "button.stop_charging_modern",
              ].includes(row.key)
            )
              used.add(row.entity_id);
        }
        if (this.tab === "Climate" && this.row("climate.climatisation")) {
          const climate = this.row("climate.climatisation");
          body += this.climatePanel(climate);
          used.add(climate.entity_id);
        }
        const featured = primary.filter(
          (row) =>
            !(
              this.tab === "Charging" &&
              [
                "sensor.state_of_charge",
                "sensor.charging_state",
                "binary_sensor.plug_state",
                "sensor.charging_power",
                "sensor.remaining_charging_time",
                "sensor.charging_complete_time",
              ].includes(row.key)
            ) &&
            !(this.tab === "Climate" && row.key === "climate.climatisation"),
        );
        body += this.section(
          this.tab === "Trips & Consumption" ? "Last trip" : "Current status",
          featured,
          "grid glance",
        );
        const controls = rows.filter(
          (row) =>
            !used.has(row.entity_id) &&
            /^(button|switch|lock|climate|number|select)\./.test(row.key),
        );
        const settings = controls.filter(
          (row) =>
            /^(number|select)\./.test(row.key) ||
            /^switch\.climatisation_/.test(row.key),
        );
        body += this.section(
          "Actions",
          controls.filter((row) => !settings.includes(row)),
        );
        body += this.section("Settings", settings);
        for (const row of controls) used.add(row.entity_id);
      }
      const remaining = rows.filter((row) => !used.has(row.entity_id));
      if (remaining.length) {
        const expanded = this.expanded.has(this.tab);
        body +=
          '<section><button class="disclosure" data-expand aria-expanded="' +
          expanded +
          '">' +
          esc(this.tr(expanded ? "Hide details" : "More details")) +
          "</button>" +
          (expanded ? this.section("Additional information", remaining) : "") +
          "</section>";
      }
      if (this.tab === "Trips & Consumption") body += this.archiveHTML();
      if (this.tab === "Location") body += this.locationHTML();
      if (this.tab === "Charging" || this.tab === "Climate")
        body += this.timersHTML();
      if (this.tab === "Service & Health")
        body += this.healthHTML() + this.serviceHTML();
      if (this.tab === "Vehicle & Documents") body += this.ownershipHTML();
      if (this.tab === "Vehicle & Documents" && available(modelState))
        body +=
          ("<section><h2>" + esc(this.tr("Vehicle identity")) + "</h2><p>") +
          esc(attrs.model_year || this.tr("Model year unknown")) +
          " · " +
          esc(attrs.vehicle_type ? title(attrs.vehicle_type) : this.tr("Powertrain unknown")) +
          '</p><p class="muted">' +
          esc(
            attrs.identity_restored
              ? "Last known manufacturer identity"
              : attrs.presentation_source === "ha_registry_last_known"
                ? "Last known registry identity"
                : "Manufacturer information when reported",
          ) +
          "</p></section>";
      if (this.tab === "Vehicle & Documents")
        body +=
          ('<section><h2>' + esc(this.tr("Official documents & information")) + '</h2><p class="muted">' + esc(this.tr("Open the official Audi services for your vehicle.")) + '</p><div class="actions">') +
          DOCS.map(
            ([label, url]) =>
              '<a href="' +
              url +
              '" target="_blank" rel="noopener noreferrer">' +
              esc(this.tr(label)) +
              " ↗</a>",
          ).join("") +
          "</div></section>";
      if (this.tab === "Service & Health" && this._hass?.user?.is_admin)
        body +=
          ('<section><h2>' + esc(this.tr("Manage service details")) + '</h2><a href="') + esc(this.configurationURL()) + ('">' + esc(this.tr("Open Audi Connect configuration")) + '</a><p class="muted">' + esc(this.tr("Edit local dealer, warranty and appointment information in Service & maintenance.")) + '</p></section>');
      if (this.tab === "Settings")
        body +=
          ("<section><h2>" + esc(this.tr("Configuration")) + "</h2>") +
          (this._hass?.user?.is_admin
            ? ('<p>' + esc(this.tr("Manage your account, vehicle preferences, service details and connected data sources.")) + '</p><div class="actions"><a href="') + esc(this.configurationURL()) + ('">' + esc(this.tr("Manage account & preferences")) + '</a><a href="/config/devices/device/') +
              esc(vehicle.device_id) +
              ('">' + esc(this.tr("Vehicle device & entities")) + '</a></div>')
            : ("<p>" + esc(this.tr("Account configuration requires a Home Assistant administrator. You can manage permitted vehicle controls on the function tabs.")) + "</p>")) +
          "</section>";
    } else
      body =
        "<section><h2>" +
        esc(this.tr(this.loading ? "Loading vehicles…" : "No accessible Audi vehicles")) +
        ("</h2><p>" + esc(this.tr("Check that your Audi account is connected and that you have access to a vehicle.")) + "</p></section>");
    this.shadowRoot.innerHTML =
      "<style>" +
      ":host{display:block;color:var(--primary-text-color);background:var(--primary-background-color);min-height:100%;font-family:var(--paper-font-body1_-_font-family,inherit)}" +
      "*{box-sizing:border-box}main{max-width:1240px;margin:auto;padding:clamp(12px,3vw,32px)}header{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px}header strong{font-size:1.35rem;margin-right:auto}select,button,a,input{font:inherit}button,select,a,input{min-height:42px;border:1px solid var(--divider-color);border-radius:10px;padding:9px 13px;color:var(--primary-text-color);background:var(--card-background-color);cursor:pointer}a{display:inline-flex;align-items:center;text-decoration:none}button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid var(--primary-color)}button:disabled{opacity:.5;cursor:default}" +
      ".hero{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:150px;border-radius:22px;padding:clamp(18px,4vw,36px);background:var(--card-background-color);border:1px solid var(--divider-color);overflow:hidden}.hero img{width:min(48%,500px);max-height:220px;object-fit:contain}.hero h1{margin:6px 0;font-size:clamp(1.6rem,4vw,2.8rem)}.eyebrow{letter-spacing:.15em;font-size:.75rem;color:var(--secondary-text-color)}.muted,small,.label{color:var(--secondary-text-color)}" +
      "nav{display:flex;gap:8px;overflow:auto;padding:16px 0}nav button{white-space:nowrap;flex:1;font-weight:600}.subnav{padding:0 0 8px}.subnav button{flex:0 0 auto;font-weight:400}.shortcuts{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px}.shortcuts button{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:8px;padding:14px 8px}.shortcuts ha-icon{--mdc-icon-size:26px}.disclosure{width:100%;text-align:left}.glance .tile{min-height:110px}.quickbar{display:flex;gap:8px;flex-wrap:wrap}.quickbar button{flex:1 0 auto;min-width:110px}.glance .tile:not(:has(.action)):not(:has(.editor)){min-height:96px}.quick .tile{min-height:125px}nav button[aria-pressed=true],.action{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color)}section{margin:12px 0 24px}h2{font-size:1.15rem;margin:10px 0 12px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px}.tile{display:flex;flex-direction:column;gap:9px;min-height:140px;border:1px solid var(--divider-color);background:var(--card-background-color);border-radius:16px;padding:16px;overflow-wrap:anywhere}.tile strong{font-size:1.4rem;text-transform:none}.label{font-size:.86rem}.actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:auto}.tile button{font-size:.85rem}.editor{display:flex;gap:6px;align-items:center}.editor input,.editor select{min-width:0;width:100%}.meter{height:7px;background:var(--divider-color);border-radius:7px;overflow:hidden}.meter span{display:block;height:100%;background:var(--primary-color);border-radius:7px}.message{padding:12px;border-left:3px solid var(--primary-color);background:var(--card-background-color)}.table{overflow:auto}table{width:100%;border-collapse:collapse}td,th{padding:10px;border-bottom:1px solid var(--divider-color);text-align:left}" +
      "@media(max-width:600px){.hero{flex-direction:column;align-items:flex-start;gap:4px}.hero img{width:100%;max-height:145px}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.tile{padding:12px}.tile strong{font-size:1.12rem}}" +
      ".hero{display:block;padding:18px;border-radius:20px;min-height:0}.hero-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.hero-head h1{font-size:1.4rem}.hero-head p{margin:5px 0;color:var(--secondary-text-color)}.hero-head select{max-width:45%}.hero-status{font-size:.9rem}.hero-footer{display:flex;align-items:center;justify-content:space-between;font-size:.85rem;color:var(--secondary-text-color);margin-top:10px;gap:8px}.hero-footer button{border:0;padding:5px;min-height:32px}.vehicle-picture{margin-top:12px;border-radius:14px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:var(--secondary-background-color);height:clamp(180px,36vw,360px)}.vehicle-picture img{width:100%;height:100%;max-height:none;object-fit:contain}.energy-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}.energy{background:var(--card-background-color);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:8px}.energy strong{font-size:1.8rem}.energy ha-icon{--mdc-icon-size:18px}.electric .meter span{background:#64c99b}.fuel .meter span{background:#7da7d9}.status-card{background:var(--card-background-color);border-radius:16px;padding:16px}.status-row{display:flex;align-items:center;gap:10px;width:100%;border:0;border-bottom:1px solid var(--divider-color);border-radius:0;text-align:left;padding:11px 0;background:transparent}.status-row:last-child{border:0}.status-value{margin-left:auto;text-align:right}.status-value small{display:block}.total-range{color:var(--secondary-text-color);font-size:.9rem}.shortcuts button{background:var(--card-background-color);border:0}.shortcuts{grid-template-columns:repeat(auto-fit,minmax(70px,1fr))}nav button{flex:0 0 auto;border:0;border-radius:24px;background:transparent}nav button[aria-pressed=true]{background:var(--primary-text-color);color:var(--primary-background-color)}.settings-button{border:0;background:transparent}.hero-head h1{overflow-wrap:anywhere}.service-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}.service-form label{display:flex;flex-direction:column;gap:6px}.service-form input{width:100%}.trip-chart{display:grid;gap:9px;margin:16px 0}.trip-chart>div{display:grid;grid-template-columns:90px 1fr 70px;align-items:center;gap:8px}.trip-chart>div>span{text-align:right}#parking-map{margin:12px 0}.climate-panel{text-align:center}.climate-panel svg{display:block;width:min(100%,260px);margin:0 auto}.climate-panel .actions,.climate-panel .editor{justify-content:center;margin:12px auto;max-width:360px}.charge-level{display:grid;gap:8px;margin:14px 0}.charge-level strong{font-size:2.4rem}.charge-panel .actions{margin-top:16px}.attention{font-weight:600;color:var(--warning-color,var(--primary-text-color))}" +
      ('</style><main><header><div style="flex:1"><strong>Audi Connect</strong><div class="muted">' + esc(this.tr("My garage")) + '</div></div>') +
      (vehicle
        ? ('<button class="settings-button" data-tab="Settings" aria-label="' + esc(this.tr("Settings")) + '" title="' + esc(this.tr("Settings")) + '"><ha-icon icon="mdi:cog-outline"></ha-icon></button>')
        : "<button data-refresh " +
          (this.loading ? "disabled" : "") +
          (">" + esc(this.tr("Refresh view")) + "</button>")) +
      "</header>" +
      (this.message
        ? '<p class="message" role="status">' + esc(this.tr(this.message)) + "</p>"
        : "") +
      body +
      "</main>";
    if (this.tab === "Location") void this.mountMap();
  }
}
customElements.define("audiconnect-vehicle-panel", AudiVehiclePanel);
