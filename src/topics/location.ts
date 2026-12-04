// The topics of /location (one page each, /location/<slug>): the maps, Turkish region and address pickers and the
// seat plans on march/location. Tiles, geocoding and neighbourhood lists are the app's own hooks: nothing here calls
// an outside service.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "map-view", title: "Harita", name: "MapView", desc: "Kaydırılan harita: işaretçiler, kümeler, ısı, rotalar, çizim; karolar senin kancan.", group: "Haritalar" },
  { slug: "tr-region-picker", title: "İl / İlçe / Mahalle seçici", name: "TrRegionPicker", desc: "Türkçe aramalı, zincirli il → ilçe → mahalle seçici; 81 il plakasıyla, 973 ilçe.", group: "Konum" },
  { slug: "address-autocomplete", title: "Adres arama", name: "AddressAutocomplete", desc: "Kendi servisinle adres arama: gecikmeli sorgu, eski isteği iptal, eşleşme vurgusu, son seçimler.", group: "Konum" },
  { slug: "seat-picker", title: "Koltuk ve masa seçici", name: "SeatPicker", desc: "Salon, konser, tiyatro ve restoran için koltuk ve masa seçici; fiyat bölgeleri, canlı doluluk, yakınlaştırma ve toplam.", group: "Mekân ve etkinlik" },
];
