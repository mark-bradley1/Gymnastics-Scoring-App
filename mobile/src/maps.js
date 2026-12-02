import { Linking, Platform } from 'react-native';

// Apple Maps only makes sense on iPhone and iPad. Google Maps works everywhere.
export const showAppleMaps = Platform.OS === 'ios';

// Both links accept a plain address or venue name as a search.
export function mapUrl(provider, address) {
  const query = encodeURIComponent(address);
  if (provider === 'apple') return `https://maps.apple.com/?q=${query}`;
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function openInMaps(provider, address) {
  return Linking.openURL(mapUrl(provider, address));
}
