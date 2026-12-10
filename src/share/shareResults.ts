import { File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import { RESULTS_CARD_HEIGHT, RESULTS_CARD_WIDTH } from '@/share/ResultsCard';

export type ShareOutcome = 'shared' | 'unavailable' | 'failed';

type Shot = { readonly current: unknown };

/**
 * Captures the off-screen results card and opens the system share sheet.
 * The temp PNG is deleted whether the sheet is completed or cancelled.
 */
export async function shareResultsCard(view: Shot): Promise<ShareOutcome> {
  if (view.current == null) return 'failed';
  let uri: string | null = null;
  try {
    const available = await Sharing.isAvailableAsync();
    if (!available) return 'unavailable';
    uri = await captureRef(view as Parameters<typeof captureRef>[0], {
      format: 'png',
      quality: 1,
      width: RESULTS_CARD_WIDTH,
      height: RESULTS_CARD_HEIGHT,
    });
    await Sharing.shareAsync(uri, {
      mimeType: 'image/png',
      UTI: 'public.png',
      dialogTitle: 'Share results',
    });
    return 'shared';
  } catch {
    return 'failed';
  } finally {
    if (uri) {
      try {
        const file = new File(uri);
        if (file.exists) file.delete();
      } catch {
        // The cache file is temporary. A failed delete should not surface as an error.
      }
    }
  }
}
