import { File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { RESULTS_CARD_HEIGHT, RESULTS_CARD_WIDTH } from '@/share/ResultsCard';
import type { ResultsCardModel } from '@/share/model';
import { resultsPlainText } from '@/share/text';

export type ShareOutcome = 'shared' | 'unavailable' | 'failed';
export type ShareResultOutcome = 'image' | 'text' | 'failed';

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

/**
 * Opens the image share sheet. If that cannot start, opens a plain-text sheet
 * with the same result. Cancelling either sheet returns without an error.
 */
export async function shareResult(view: Shot, model: ResultsCardModel): Promise<ShareResultOutcome> {
  const image = await shareResultsCard(view);
  if (image === 'shared') return 'image';
  try {
    await Share.share({ message: resultsPlainText(model) });
    return 'text';
  } catch {
    return 'failed';
  }
}
